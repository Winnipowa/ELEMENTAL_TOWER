import Foundation
import Capacitor
import StoreKit

// Achats App Store (StoreKit 2) pour l'app iOS : packs d'étoiles premium (consommables). Repris de Chamagumi.
// La feuille d'achat est celle d'Apple ; l'app envoie ensuite la transaction au serveur (/api/purchases/verify),
// qui la relit chez Apple avant de donner quoi que ce soit, puis l'app la termine (finish). Une transaction non
// terminée revient à chaque lancement (Transaction.unfinished) : rien n'est perdu si l'app se ferme entre-temps.
// Côté app : meta/store40.js. Enregistré par MainViewController.
@objc(AppStoreBillingPlugin)
public class AppStoreBillingPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AppStoreBillingPlugin"
    public let jsName = "AppStoreBilling"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "products", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchases", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "sync", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "finish", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "environment", returnType: CAPPluginReturnPromise),
    ]

    private var details: [String: Product] = [:]
    private var updates: Task<Void, Never>?

    override public func load() {
        // Renouvellements, achats en attente validés plus tard, achats faits sur un autre appareil.
        updates = Task.detached { [weak self] in
            for await result in Transaction.updates {
                self?.notifyListeners("transactionUpdated", data: Self.json(result))
            }
        }
    }

    deinit {
        updates?.cancel()
    }

    /// Environnement de l'app : « Sandbox » (TestFlight), « Xcode » ou « Production » (App Store). Un build de test
    /// (CGV provisoires) n'ouvre la feuille d'achat qu'en bac à sable. Avant iOS 16 : nom du reçu (sandboxReceipt).
    @objc func environment(_ call: CAPPluginCall) {
        Task {
            if #available(iOS 16.0, *), let result = try? await AppTransaction.shared, case .verified(let app) = result {
                call.resolve(["environment": app.environment.rawValue])
                return
            }
            let sandbox = Bundle.main.appStoreReceiptURL?.lastPathComponent == "sandboxReceipt"
            call.resolve(["environment": sandbox ? "Sandbox" : "Production"])
        }
    }

    /// { ids: [...] } : détails des produits tels qu'Apple les vend dans le pays du compte : prix affiché (devise locale),
    /// montant et code de la devise (calculs d'affichage), essai possible pour ce compte Apple et sa durée.
    @objc func products(_ call: CAPPluginCall) {
        let ids = call.getArray("ids", String.self) ?? []
        Task {
            do {
                let list = try await Product.products(for: ids)
                var out: [[String: Any]] = []
                for p in list {
                    self.details[p.id] = p
                    var item: [String: Any] = [
                        "id": p.id,
                        "price": p.displayPrice,
                        "amount": NSDecimalNumber(decimal: p.price).doubleValue,
                        "currency": p.priceFormatStyle.currencyCode,
                    ]
                    if let sub = p.subscription {
                        item["introEligible"] = await sub.isEligibleForIntroOffer
                        // Offre de lancement « essai gratuit » configurée dans App Store Connect (durée choisie là-bas).
                        if let offer = sub.introductoryOffer, offer.paymentMode == .freeTrial {
                            let unit = offer.period.unit
                            item["trialUnit"] = unit == .day ? "day" : unit == .week ? "week" : unit == .month ? "month" : "year"
                            item["trialValue"] = offer.period.value
                        }
                    }
                    out.append(item)
                }
                call.resolve(["products": out])
            } catch {
                call.reject("produits_indisponibles", nil, error)
            }
        }
    }

    /// { productId, accountId } : ouvre la feuille d'achat d'Apple. accountId (identifiant du joueur) est
    /// gardé par Apple avec la transaction (appAccountToken) : le serveur vérifie qu'il correspond au compte connecté.
    @objc func purchase(_ call: CAPPluginCall) {
        guard let id = call.getString("productId"), let product = details[id] else {
            call.reject("produit_inconnu")
            return
        }
        guard let account = call.getString("accountId"), let token = UUID(uuidString: account) else {
            call.reject("compte_inconnu")
            return
        }
        Task {
            do {
                let result = try await product.purchase(options: [.appAccountToken(token)])
                switch result {
                case .success(let verification):
                    call.resolve(["code": "ok", "transaction": Self.json(verification)])
                case .userCancelled:
                    call.resolve(["code": "annule"])
                case .pending:
                    // Achat à faire approuver (contrôle parental) : il arrivera par Transaction.updates.
                    call.resolve(["code": "attente"])
                @unknown default:
                    call.resolve(["code": "inconnu"])
                }
            } catch {
                call.reject("achat_impossible", nil, error)
            }
        }
    }

    /// Abonnements en cours et achats pas encore terminés de ce compte Apple (restauration, reprise au lancement).
    @objc func purchases(_ call: CAPPluginCall) {
        Task {
            call.resolve(["transactions": await Self.current()])
        }
    }

    /// « Restaurer mes achats » : resynchronise avec l'App Store (peut demander le mot de passe Apple), puis liste.
    @objc func sync(_ call: CAPPluginCall) {
        Task {
            do {
                try await AppStore.sync()
                call.resolve(["transactions": await Self.current()])
            } catch {
                call.reject("synchronisation_impossible", nil, error)
            }
        }
    }

    /// { id } : termine la transaction une fois les droits écrits par le serveur.
    @objc func finish(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), let wanted = UInt64(id) else {
            call.reject("transaction_inconnue")
            return
        }
        Task {
            for await result in Transaction.unfinished {
                if case .verified(let t) = result, t.id == wanted {
                    await t.finish()
                }
            }
            call.resolve()
        }
    }

    private static func current() async -> [[String: Any]] {
        var out: [[String: Any]] = []
        var seen = Set<UInt64>()
        for await result in Transaction.currentEntitlements {
            let t = result.unsafePayloadValue
            if seen.insert(t.id).inserted { out.append(json(result)) }
        }
        for await result in Transaction.unfinished {
            let t = result.unsafePayloadValue
            if seen.insert(t.id).inserted { out.append(json(result)) }
        }
        return out
    }

    /// Ce que l'app transmet au serveur : l'identifiant suffit, le serveur relit la transaction chez Apple.
    private static func json(_ result: VerificationResult<Transaction>) -> [String: Any] {
        let t = result.unsafePayloadValue
        var verified = false
        if case .verified = result { verified = true }
        return [
            "id": String(t.id),
            "originalId": String(t.originalID),
            "productId": t.productID,
            "subscription": t.productType == .autoRenewable,
            "verified": verified,
            "revoked": t.revocationDate != nil,
        ]
    }
}
