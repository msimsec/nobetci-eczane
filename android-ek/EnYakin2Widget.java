package app.simsec.eczane;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/** Widget (2×1): solda simge (uygulamayı açar), sağda "En yakın eczane" düğmesi (en yakın nöbetçiye yol tarifi). */
public class EnYakin2Widget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        WidgetPlugin.kur(c, m, ids, R.layout.widget_enyakin2, "enyakin", 31, true);
    }
}
