import UIKit
import Capacitor

// Vue de Capacitor, avec le module d'achats App Store.
class MainViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(AppStoreBillingPlugin())
    }
}
