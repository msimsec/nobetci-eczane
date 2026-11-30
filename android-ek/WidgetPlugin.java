package app.simsec.eczane;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Ana ekran widget'ları (EnYakinWidget, EnYakin2Widget, SesWidget, SeritWidget) ile uygulama arasındaki köprü.
 * Widget'taki düğme uygulamayı bir "ac" değeriyle açar: "enyakin" (en yakın nöbetçiye yol tarifi), "ses" (sesli arama) ya da "liste".
 * bekleyen():  { ac } — bekleyen isteği verir ve siler (yoksa ""). Uygulama açıkken yeni istek gelirse "ac" olayı gönderilir;
 *              uygulama yine bekleyen() ile okur (istek iki kez işlenmesin).
 * Widget kendi başına konum almaz, ağ isteği yapmaz; yalnız uygulamayı açar.
 */
@CapacitorPlugin(name = "Widget")
public class WidgetPlugin extends Plugin {
    static final String EK = "nobetciAc";
    private static String bekleyen = null;
    private static WidgetPlugin ornek = null;

    /** Widget düğmesi için: uygulamayı verilen istekle açan niyet. */
    static PendingIntent niyet(Context c, String ac, int kod) {
        Intent i = new Intent(c, MainActivity.class);
        i.setAction(c.getPackageName() + ".WIDGET_" + ac); // istekler birbirinin yerine geçmesin
        i.putExtra(EK, ac);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, kod, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Widget'ı çizer: w_git düğmesi verilen isteği, (varsa) w_ac simgesi "liste" isteğini gönderir. */
    static void kur(Context c, android.appwidget.AppWidgetManager m, int[] ids, int duzen, String gitAc, int kod, boolean acVar) {
        for (int id : ids) {
            android.widget.RemoteViews v = new android.widget.RemoteViews(c.getPackageName(), duzen);
            if (acVar) v.setOnClickPendingIntent(R.id.w_ac, niyet(c, "liste", kod));
            v.setOnClickPendingIntent(R.id.w_git, niyet(c, gitAc, kod + 1));
            m.updateAppWidget(id, v);
        }
    }

    /** MainActivity açılırken ve yeni niyet gelince çağırır. Son uygulamalar ekranından dönüş eski isteği yinelemez. */
    static synchronized void niyetGeldi(Intent i) {
        if (i == null) return;
        if ((i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        String ac = i.getStringExtra(EK);
        if (ac == null || ac.isEmpty()) return;
        i.removeExtra(EK);
        bekleyen = ac;
        WidgetPlugin p = ornek;
        if (p != null) {
            try {
                p.notifyListeners("ac", new JSObject());
            } catch (Exception ignored) {
            }
        }
    }

    @Override
    public void load() {
        ornek = this;
    }

    @Override
    protected void handleOnDestroy() {
        if (ornek == this) ornek = null;
    }

    @PluginMethod
    public void bekleyen(PluginCall call) {
        String ac;
        synchronized (WidgetPlugin.class) {
            ac = bekleyen;
            bekleyen = null;
        }
        JSObject r = new JSObject();
        r.put("ac", ac == null ? "" : ac);
        call.resolve(r);
    }
}
