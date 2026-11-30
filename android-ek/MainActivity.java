package app.simsec.eczane;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Uygulamanın kendi eklentileri (npm'den gelmeyen) burada kaydedilir.
        registerPlugin(SesPlugin.class); // Sesli arama ve sesli yanıt
        registerPlugin(PaylasPlugin.class); // Paylaşma penceresi ve harita uygulaması seçimi
        registerPlugin(WidgetPlugin.class); // Ana ekran widget'larından gelen istek
        registerPlugin(KonumPlugin.class); // Telefonun konumu açık mı; kapalıysa ayar ekranı
        WidgetPlugin.niyetGeldi(getIntent());
        super.onCreate(savedInstanceState);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        WidgetPlugin.niyetGeldi(intent); // uygulama açıkken widget'a dokunuldu
    }
}
