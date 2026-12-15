package com.elementaltower.game;

import android.app.Activity;

import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Google Play Billing pour Elemental Tower (repris de Chamagumi) : liste des produits, achat, achats en cours.
 * L'app n'accorde jamais rien elle-même : chaque achat est envoyé au serveur (/api/purchases/verify), qui le vérifie
 * auprès de Google, enregistre les étoiles, puis le consomme.
 */
@CapacitorPlugin(name = "PlayBilling")
public class PlayBillingPlugin extends Plugin implements PurchasesUpdatedListener {
    private BillingClient client;
    private PluginCall purchaseCall;
    /** Détails des produits déjà chargés (nécessaires pour lancer un achat). */
    private final Map<String, ProductDetails> details = new HashMap<>();

    @Override
    public void load() {
        client = BillingClient.newBuilder(getContext())
            .setListener(this)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
    }

    private interface Ready {
        void run();
    }

    private void connected(PluginCall call, Ready ready) {
        if (client.isReady()) {
            ready.run();
            return;
        }
        client.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(BillingResult result) {
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) ready.run();
                else call.reject(result.getDebugMessage(), String.valueOf(result.getResponseCode()));
            }

            @Override
            public void onBillingServiceDisconnected() {
                // La reconnexion automatique s'en charge à la prochaine demande.
            }
        });
    }

    /** { subs: [ids], inapp: [ids] } → { products: [...] } avec prix et offres tels que Google Play les affiche. */
    @PluginMethod
    public void products(PluginCall call) {
        connected(call, () -> {
            JSArray subs = call.getArray("subs", new JSArray());
            JSArray inapp = call.getArray("inapp", new JSArray());
            JSArray out = new JSArray();
            List<String[]> groups = new ArrayList<>();
            try {
                for (int i = 0; i < subs.length(); i++) groups.add(new String[] { subs.getString(i), BillingClient.ProductType.SUBS });
                for (int i = 0; i < inapp.length(); i++) groups.add(new String[] { inapp.getString(i), BillingClient.ProductType.INAPP });
            } catch (Exception e) {
                call.reject("liste_invalide");
                return;
            }
            if (groups.isEmpty()) {
                JSObject r = new JSObject();
                r.put("products", out);
                call.resolve(r);
                return;
            }
            queryGroups(call, groups, 0, out);
        });
    }

    /** Une requête par type de produit (Google ne mélange pas abonnements et achats ponctuels). */
    private void queryGroups(PluginCall call, List<String[]> groups, int typeIndex, JSArray out) {
        String[] types = { BillingClient.ProductType.SUBS, BillingClient.ProductType.INAPP };
        if (typeIndex >= types.length) {
            JSObject r = new JSObject();
            r.put("products", out);
            call.resolve(r);
            return;
        }
        String type = types[typeIndex];
        List<QueryProductDetailsParams.Product> list = new ArrayList<>();
        for (String[] g : groups) {
            if (g[1].equals(type)) list.add(QueryProductDetailsParams.Product.newBuilder().setProductId(g[0]).setProductType(type).build());
        }
        if (list.isEmpty()) {
            queryGroups(call, groups, typeIndex + 1, out);
            return;
        }
        client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(list).build(), (result, detailsResult) -> {
            if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                call.reject(result.getDebugMessage(), String.valueOf(result.getResponseCode()));
                return;
            }
            for (ProductDetails pd : detailsResult.getProductDetailsList()) {
                details.put(pd.getProductId(), pd);
                out.put(describe(pd));
            }
            queryGroups(call, groups, typeIndex + 1, out);
        });
    }

    private JSObject describe(ProductDetails pd) {
        JSObject p = new JSObject();
        p.put("productId", pd.getProductId());
        p.put("type", pd.getProductType());
        p.put("title", pd.getName());
        ProductDetails.OneTimePurchaseOfferDetails once = pd.getOneTimePurchaseOfferDetails();
        if (once != null) {
            p.put("price", once.getFormattedPrice());
            p.put("priceMicros", once.getPriceAmountMicros());
            p.put("currency", once.getPriceCurrencyCode());
        }
        List<ProductDetails.SubscriptionOfferDetails> offers = pd.getSubscriptionOfferDetails();
        if (offers != null) {
            JSArray list = new JSArray();
            for (ProductDetails.SubscriptionOfferDetails o : offers) {
                JSObject jo = new JSObject();
                jo.put("basePlanId", o.getBasePlanId());
                jo.put("offerId", o.getOfferId());
                JSArray phases = new JSArray();
                for (ProductDetails.PricingPhase ph : o.getPricingPhases().getPricingPhaseList()) {
                    JSObject jp = new JSObject();
                    jp.put("price", ph.getFormattedPrice());
                    jp.put("priceMicros", ph.getPriceAmountMicros());
                    jp.put("currency", ph.getPriceCurrencyCode());
                    jp.put("period", ph.getBillingPeriod());
                    jp.put("cycles", ph.getBillingCycleCount());
                    jp.put("recurrence", ph.getRecurrenceMode());
                    phases.put(jp);
                }
                jo.put("phases", phases);
                list.put(jo);
            }
            p.put("offers", list);
        }
        return p;
    }

    /**
     * { productId, basePlanId?, offerId?, accountId } : ouvre la feuille d'achat de Google Play. accountId (identifiant du
     * joueur) est gardé par Google avec l'achat : le serveur vérifie qu'il correspond au compte connecté.
     */
    @PluginMethod
    public void purchase(PluginCall call) {
        String productId = call.getString("productId");
        String accountId = call.getString("accountId");
        // CGV du build (64 caractères au plus) : gardées par Google avec l'achat, relues par le serveur (play.ts).
        String profileId = call.getString("profileId");
        ProductDetails pd = productId == null ? null : details.get(productId);
        if (pd == null || accountId == null || accountId.isEmpty()) {
            call.reject("produit_inconnu");
            return;
        }
        BillingFlowParams.ProductDetailsParams.Builder item = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(pd);
        if (BillingClient.ProductType.SUBS.equals(pd.getProductType())) {
            String basePlan = call.getString("basePlanId");
            String offerId = call.getString("offerId");
            String token = null;
            List<ProductDetails.SubscriptionOfferDetails> offers = pd.getSubscriptionOfferDetails();
            if (offers != null) {
                for (ProductDetails.SubscriptionOfferDetails o : offers) {
                    boolean samePlan = o.getBasePlanId().equals(basePlan);
                    boolean sameOffer = offerId == null ? o.getOfferId() == null : offerId.equals(o.getOfferId());
                    if (samePlan && sameOffer) token = o.getOfferToken();
                }
            }
            if (token == null) {
                call.reject("offre_indisponible");
                return;
            }
            item.setOfferToken(token);
        }
        Activity activity = getActivity();
        connected(call, () -> {
            BillingFlowParams.Builder flow = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(Collections.singletonList(item.build()))
                .setObfuscatedAccountId(accountId);
            if (profileId != null && !profileId.isEmpty() && profileId.length() <= 64) flow.setObfuscatedProfileId(profileId);
            BillingFlowParams params = flow.build();
            purchaseCall = call;
            call.setKeepAlive(true);
            BillingResult result = client.launchBillingFlow(activity, params);
            if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                purchaseCall = null;
                call.setKeepAlive(false);
                call.reject(result.getDebugMessage(), String.valueOf(result.getResponseCode()));
            }
        });
    }

    /** Résultat de la feuille d'achat, et achats terminés plus tard (paiement différé) : l'app les envoie au serveur. */
    @Override
    public void onPurchasesUpdated(BillingResult result, List<Purchase> purchases) {
        JSObject data = new JSObject();
        data.put("code", result.getResponseCode());
        data.put("purchases", toJs(purchases));
        if (purchaseCall != null) {
            PluginCall call = purchaseCall;
            purchaseCall = null;
            call.setKeepAlive(false);
            call.resolve(data);
        }
        notifyListeners("purchasesUpdated", data);
    }

    /** Achats en cours sur ce compte Google (abonnements actifs, achats ponctuels pas encore consommés). */
    @PluginMethod
    public void purchases(PluginCall call) {
        connected(call, () -> client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.SUBS).build(), (r1, subs) ->
            client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (r2, inapp) -> {
                JSArray all = toJs(subs);
                JSArray more = toJs(inapp);
                for (int i = 0; i < more.length(); i++) {
                    try {
                        all.put(more.get(i));
                    } catch (Exception ignored) {
                        // élément illisible : ignoré
                    }
                }
                JSObject r = new JSObject();
                r.put("purchases", all);
                call.resolve(r);
            })
        ));
    }

    private JSArray toJs(List<Purchase> purchases) {
        JSArray list = new JSArray();
        if (purchases == null) return list;
        for (Purchase p : purchases) {
            JSObject o = new JSObject();
            o.put("token", p.getPurchaseToken());
            o.put("orderId", p.getOrderId());
            o.put("products", new JSArray(p.getProducts()));
            o.put("state", p.getPurchaseState());
            o.put("acknowledged", p.isAcknowledged());
            o.put("autoRenewing", p.isAutoRenewing());
            list.put(o);
        }
        return list;
    }
}
