package app.simsec.eczane;

import android.content.Context;
import android.content.Intent;
import android.location.LocationManager;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Telefonun konum servisi açık mı, kapalıysa açtırma.
 * durum():  { acik } — telefonun konumu (GPS / ağ) açık mı. Konumun kendisini okumaz, izin gerektirmez.
 * ac():     telefonun konum ayarları ekranını açar; kullanıcı konumu oradan açar.
 * Konum kapalıyken "en yakın" araması uzun süre bekleyip sonuçsuz kalıyordu; uygulama önce buna bakar.
 */
@CapacitorPlugin(name = "Konum")
public class KonumPlugin extends Plugin {

    @PluginMethod
    public void durum(PluginCall call) {
        JSObject r = new JSObject();
        boolean acik = true; // bilinemiyorsa açık sayılır: uygulama eskisi gibi konumu ister
        try {
            LocationManager lm = (LocationManager) getContext().getSystemService(Context.LOCATION_SERVICE);
            if (lm != null) {
                if (Build.VERSION.SDK_INT >= 28) {
                    acik = lm.isLocationEnabled();
                } else {
                    acik = lm.isProviderEnabled(LocationManager.GPS_PROVIDER) || lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER);
                }
            }
        } catch (Exception ignored) {
        }
        r.put("acik", acik);
        call.resolve(r);
    }

    @PluginMethod
    public void ac(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getActivity().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("konum ayarları açılamadı");
        }
    }
}
