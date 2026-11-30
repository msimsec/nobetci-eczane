package app.simsec.eczane;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/** Küçük widget (1×1): kırmızı kare içinde yol tarifi işareti; dokununca en yakın nöbetçi eczaneye yol tarifi başlar. */
public class EnYakinWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        WidgetPlugin.kur(c, m, ids, R.layout.widget_enyakin, "enyakin", 11, false);
    }
}
