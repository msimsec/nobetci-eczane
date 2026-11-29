package app.simsec.eczane;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.widget.RemoteViews;

/** Küçük widget (2×1): simge uygulamayı açar; kırmızı konum düğmesi en yakın nöbetçi eczaneye yol tarifini başlatır. */
public class EnYakinWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_enyakin);
            v.setOnClickPendingIntent(R.id.w_ac, WidgetPlugin.niyet(c, "liste", 11));
            v.setOnClickPendingIntent(R.id.w_git, WidgetPlugin.niyet(c, "enyakin", 12));
            m.updateAppWidget(id, v);
        }
    }
}
