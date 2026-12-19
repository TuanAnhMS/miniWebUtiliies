// Compact 12-language SEO catalog for the 25 tools added in Waves 2–4.
// Each tool provides native localized names, descriptions, and search keywords in all 12 languages,
// plus structured SEO title, description, guide, and FAQs for static prerendering.

const LANG_WRAP = {
  en: {
    suffix: 'Free Online Tool (100% Local)',
    privacy: 'Runs 100% locally in your browser with zero uploads and zero login.',
    guide: (n) => [`Open ${n} directly in your browser — no installation required.`, 'Enter, paste, or select your local files to process instantly.', 'Copy or download the result with complete privacy.'],
    faqQ: (n) => `Is ${n} free and private?`,
    faqA: 'Yes! It is 100% free, ad-free, and processes everything locally inside your browser without uploading data.',
  },
  vi: {
    suffix: 'Công cụ trực tuyến miễn phí (100% Cục bộ)',
    privacy: 'Chạy 100% trên trình duyệt, không tải file lên máy chủ, không cần đăng nhập.',
    guide: (n) => [`Mở ${n} trực tiếp trên trình duyệt — không cần cài đặt.`, 'Nhập, dán hoặc chọn tệp cục bộ để xử lý ngay lập tức.', 'Sao chép hoặc tải xuống kết quả an toàn tuyệt đối.'],
    faqQ: (n) => `${n} có miễn phí và bảo mật không?`,
    faqA: 'Có! Hoàn toàn miễn phí, không quảng cáo và xử lý 100% cục bộ trên máy của bạn.',
  },
  es: {
    suffix: 'Herramienta Online Gratis (100% Local)',
    privacy: 'Funciona 100% localmente en tu navegador sin subir archivos.',
    guide: (n) => [`Abre ${n} en tu navegador.`, 'Introduce o selecciona tus archivos locales.', 'Copia o descarga el resultado al instante.'],
    faqQ: (n) => `¿Es ${n} gratis y privado?`,
    faqA: 'Sí, 100% gratis, sin anuncios y sin envíos a servidores.',
  },
  zh: {
    suffix: '免费在线工具（100% 本地处理）',
    privacy: '100% 在浏览器本地运行，无需上传文件，无需登录。',
    guide: (n) => [`在浏览器中直接打开${n}。`, '输入、粘贴或选择本地文件即时处理。', '一键复制或下载结果，数据永不离开设备。'],
    faqQ: (n) => `${n}是否免费且安全？`,
    faqA: '是的，完全免费、无广告，所有处理均在浏览器本地完成。',
  },
  ja: {
    suffix: '無料オンラインツール（完全ローカル処理）',
    privacy: 'サーバーへのアップロード不要。すべてブラウザ内で完結します。',
    guide: (n) => [`ブラウザで${n}を開きます。`, 'テキスト入力またはローカルファイルを選択します。', '結果をコピーまたはダウンロードします。'],
    faqQ: (n) => `${n}は無料で安全ですか？`,
    faqA: 'はい、完全無料・広告なしで、すべての処理が端末内で完結します。',
  },
  ko: {
    suffix: '무료 온라인 도구 (100% 로컬 처리)',
    privacy: '서버 업로드나 로그인 없이 브라우저에서 100% 로컬로 실행됩니다.',
    guide: (n) => [`브라우저에서 ${n}을(를) 여세요.`, '텍스트를 입력하거나 로컬 파일을 선택하세요.', '결과를 즉시 복사하거나 다운로드하세요.'],
    faqQ: (n) => `${n}은(는) 무료이고 안전한가요?`,
    faqA: '네, 광고 없는 100% 무료 도구이며 데이터가 외부로 전송되지 않습니다.',
  },
  fr: {
    suffix: 'Outil en Ligne Gratuit (100% Local)',
    privacy: 'Fonctionne à 100% dans votre navigateur sans aucun envoi serveur.',
    guide: (n) => [`Ouvrez ${n} dans votre navigateur.`, 'Saisissez ou sélectionnez vos fichiers locaux.', 'Copiez ou téléchargez le résultat.'],
    faqQ: (n) => `${n} est-il gratuit et privé ?`,
    faqA: 'Oui, 100% gratuit, sans pub et entièrement local.',
  },
  de: {
    suffix: 'Kostenloses Online-Tool (100% Lokal)',
    privacy: 'Läuft zu 100% lokal im Browser ohne Datei-Upload.',
    guide: (n) => [`Öffnen Sie ${n} im Browser.`, 'Daten eingeben oder lokale Datei wählen.', 'Ergebnis kopieren oder herunterladen.'],
    faqQ: (n) => `Ist ${n} kostenlos und privat?`,
    faqA: 'Ja, 100% kostenlos, werbefrei und vollständig lokal im Browser.',
  },
  pt: {
    suffix: 'Ferramenta Online Grátis (100% Local)',
    privacy: 'Funciona 100% localmente no navegador sem enviar arquivos.',
    guide: (n) => [`Abra ${n} no navegador.`, 'Digite ou selecione seus arquivos locais.', 'Copie ou baixe o resultado.'],
    faqQ: (n) => `${n} é gratuito e privado?`,
    faqA: 'Sim, 100% grátis, sem anúncios e totalmente local.',
  },
  hi: {
    suffix: 'मुफ्त ऑनलाइन टूल (100% लोकल)',
    privacy: 'बिना किसी अपलोड के 100% आपके ब्राउज़र में लोकल चलता है।',
    guide: (n) => [`ब्राउज़र में ${n} खोलें।`, 'डेटा दर्ज करें या लोकल फ़ाइल चुनें।', 'परिणाम कॉपी या डाउनलोड करें।'],
    faqQ: (n) => `क्या ${n} मुफ्त और सुरक्षित है?`,
    faqA: 'हाँ, यह 100% मुफ्त और लोकल है।',
  },
  id: {
    suffix: 'Alat Online Gratis (100% Lokal)',
    privacy: 'Berjalan 100% lokal di browser tanpa unggah ke server.',
    guide: (n) => [`Buka ${n} di browser.`, 'Masukkan teks atau pilih file lokal.', 'Salin atau unduh hasilnya.'],
    faqQ: (n) => `Apakah ${n} gratis dan aman?`,
    faqA: 'Ya, 100% gratis, tanpa iklan, dan diproses lokal di browser.',
  },
  ar: {
    suffix: 'أداة مجانية أونلاين (محلي 100%)',
    privacy: 'تعمل 100% محلياً داخل متصفحك بدون رفع أي ملفات.',
    guide: (n) => [`افتح ${n} في متصفحك.`, 'أدخل البيانات أو اختر ملفك المحلي.', 'انسخ أو نزّل النتيجة فوراً.'],
    faqQ: (n) => `هل ${n} مجانية وآمنة؟`,
    faqA: 'نعم، مجانية 100% وتعمل محلياً دون إرسال بياناتك.',
  },
  'zh-tw': {
    suffix: '免費線上工具（100% 本地處理）',
    privacy: '100% 在瀏覽器本地運行，無需上傳檔案，無需登入。',
    guide: (n) => [`在瀏覽器中開啟 ${n}。`, '輸入、貼上或選擇本地檔案即時處理。', '一鍵複製或下載結果。'],
    faqQ: (n) => `${n} 是否免費且安全？`,
    faqA: '是的，完全免費、無廣告且 100% 在瀏覽器本地處理。',
  },
  ru: {
    suffix: 'Бесплатный онлайн-инструмент (100% локально)',
    privacy: 'Работает на 100% локально в браузере без загрузки файлов.',
    guide: (n) => [`Откройте ${n} в браузере.`, 'Введите данные или выберите локальный файл.', 'Скопируйте или скачайте результат.'],
    faqQ: (n) => `Бесплатен и безопасен ли ${n}?`,
    faqA: 'Да, полностью бесплатно, без рекламы и без отправки данных на сервер.',
  },
  tl: {
    suffix: 'Libreng Online Tool (100% Lokal)',
    privacy: 'Gumagana 100% sa browser mo nang walang file upload.',
    guide: (n) => [`Buksan ang ${n} sa browser.`, 'Ilagay o piliin ang iyong lokal na file.', 'Kopyahin o i-download ang resulta.'],
    faqQ: (n) => `Libre at ligtas ba ang ${n}?`,
    faqA: 'Oo, 100% libre, walang ads, at lokal sa browser mo.',
  },
  ms: {
    suffix: 'Alat Dalam Talian Percuma (100% Tempatan)',
    privacy: 'Berjalan 100% secara tempatan dalam pelayar tanpa muat naik.',
    guide: (n) => [`Buka ${n} dalam pelayar anda.`, 'Masukkan data atau pilih fail tempatan.', 'Salin atau muat turun hasilnya.'],
    faqQ: (n) => `Adakah ${n} percuma dan selamat?`,
    faqA: 'Ya, 100% percuma, tanpa iklan dan diproses secara tempatan.',
  },
  th: {
    suffix: 'เครื่องมือออนไลน์ฟรี (ทำงานในเครื่อง 100%)',
    privacy: 'ทำงานในเบราว์เซอร์ 100% โดยไม่อัปโหลดไฟล์',
    guide: (n) => [`เปิด ${n} ในเบราว์เซอร์`, 'กรอกข้อมูลหรือเลือกไฟล์ในเครื่อง', 'คัดลอกหรือดาวน์โหลดผลลัพธ์ทันที'],
    faqQ: (n) => `${n} ฟรีและปลอดภัยหรือไม่?`,
    faqA: 'ใช่ ฟรี 100% ไม่มีโฆษณา และทำงานในเบราว์เซอร์ของคุณทั้งหมด',
  },
  it: {
    suffix: 'Strumento Online Gratuito (100% Locale)',
    privacy: 'Funziona al 100% localmente nel browser senza upload.',
    guide: (n) => [`Apri ${n} nel browser.`, 'Inserisci i dati o seleziona i file locali.', 'Copia o scarica il risultato.'],
    faqQ: (n) => `${n} è gratuito e sicuro?`,
    faqA: 'Sì, 100% gratis, senza pubblicità e completamente locale.',
  },
  nl: {
    suffix: 'Gratis Online Tool (100% Lokaal)',
    privacy: 'Draait 100% lokaal in je browser zonder uploads.',
    guide: (n) => [`Open ${n} in je browser.`, 'Voer gegevens in of kies lokale bestanden.', 'Kopieer of download het resultaat.'],
    faqQ: (n) => `Is ${n} gratis en veilig?`,
    faqA: 'Ja, 100% gratis, reclamevrij en volledig lokaal.',
  },
  pl: {
    suffix: 'Darmowe narzędzie online (100% lokalnie)',
    privacy: 'Działa w 100% lokalnie w przeglądarce bez wysyłania plików.',
    guide: (n) => [`Otwórz ${n} w przeglądarce.`, 'Wpisz dane lub wybierz plik lokalny.', 'Skopiuj lub pobierz wynik.'],
    faqQ: (n) => `Czy ${n} jest darmowe i bezpieczne?`,
    faqA: 'Tak, w 100% darmowe, bez reklam i lokalne w przeglądarce.',
  },
  tr: {
    suffix: 'Ücretsiz Çevrimiçi Araç (%100 Yerel)',
    privacy: 'Dosya yüklemeden tarayıcınızda %100 yerel çalışır.',
    guide: (n) => [`Tarayıcıda ${n} aracını açın.`, 'Veri girin veya yerel dosya seçin.', 'Sonucu hemen kopyalayın veya indirin.'],
    faqQ: (n) => `${n} ücretsiz ve güvenli mi?`,
    faqA: 'Evet, %100 ücretsiz, reklamsız ve tamamen yerel.',
  },
};

function makeTool(slug, category, icon, accent, names, descs, kwBase) {
  const i18n = {};
  for (const [code, wrap] of Object.entries(LANG_WRAP)) {
    const name = names[code] ?? names.en;
    const shortDesc = descs[code] ?? descs.en;
    i18n[code] = {
      name,
      shortDesc,
      seoTitle: `${name} — ${wrap.suffix}`,
      seoDesc: `${shortDesc} ${wrap.privacy}`,
      keywords: `${name}, ${kwBase}`,
      guide: wrap.guide(name),
      faqs: [{ q: wrap.faqQ(name), a: wrap.faqA }],
    };
  }
  return { slug, category, status: 'live', icon, accent, i18n };
}

export const EXTRA_TOOLS = [
  // TADashboard-inspired Web System & Hardware Monitor (Read-Only, Linux/Windows/macOS/Android)
  makeTool(
    'sys', 'network', 'cpu', '#0284c7',
    {
      en: 'System & Hardware Monitor',
      vi: 'Giám sát Phần cứng & Hệ thống',
      es: 'Monitor de Sistema y Hardware',
      zh: '系统与硬件监控（只读）',
      ja: 'システム・ハードウェアモニター',
      ko: '시스템 & 하드웨어 모니터',
      fr: 'Moniteur Système & Matériel',
      de: 'System- & Hardware-Monitor',
      pt: 'Monitor de Sistema e Hardware',
      hi: 'सिस्टम और हार्डवेयर मॉनिटर',
      id: 'Monitor Sistem & Hardware',
      ar: 'مراقب النظام والعتاد',
    },
    {
      en: 'Read-only web task manager & hardware inspector for Linux, Windows, macOS & Android: CPU, GPU (WebGL/WebGPU), RAM, FPS, kernel, temperatures & fans (read-only).',
      vi: 'Trình xem phần cứng & hệ thống chỉ đọc cho Linux, Windows, macOS & Android: CPU, GPU (WebGL/WebGPU), RAM, FPS, nhân kernel, nhiệt độ & quạt (không điều khiển).',
      es: 'Monitor de hardware de solo lectura para Linux, Windows, macOS y Android: CPU, GPU, RAM, FPS, kernel, temperaturas y ventiladores.',
      zh: '跨平台（Linux/Windows/macOS/Android）只读硬件与系统监控：CPU、GPU、内存、FPS、内核、温度与风扇转速（仅查看不控制）。',
      ja: 'Linux/Windows/macOS/Android対応の読み取り専用ハードウェア監視：CPU・GPU・メモリ・FPS・カーネル・温度・ファン回転数。',
      ko: 'Linux/Windows/macOS/Android용 읽기 전용 하드웨어 모니터: CPU, GPU, RAM, FPS, 커널, 온도 및 팬 정보.',
      fr: 'Moniteur matériel en lecture seule (Linux, Windows, macOS, Android) : CPU, GPU, RAM, FPS, noyau, températures et ventilateurs.',
      de: 'Schreibgeschützter Hardware-Monitor für Linux, Windows, macOS & Android: CPU, GPU, RAM, FPS, Kernel, Temperaturen & Lüfter.',
      pt: 'Monitor de hardware somente leitura para Linux, Windows, macOS e Android: CPU, GPU, RAM, FPS, kernel, temperaturas e ventoinhas.',
      hi: 'Linux, Windows, macOS और Android के लिए रीड-ओनली हार्डवेयर मॉनिटर: CPU, GPU, RAM, FPS, कर्नेल, तापमान और फैन।',
      id: 'Monitor hardware baca-saja untuk Linux, Windows, macOS & Android: CPU, GPU, RAM, FPS, kernel, suhu & kipas.',
      ar: 'مراقب عتاد ونظام للقراءة فقط لأنظمة Linux وWindows وmacOS وAndroid: المعالج، كرت الشاشة، الذاكرة، النواة، الحرارة والمراوح.',
    },
    'web task manager, hardware monitor, system info, gpu detector, fan rpm viewer, tadashboard web'
  ),
  // Wave 2: Image, PDF, QR, Time, Password
  makeTool(
    'img', 'media', 'img', '#ec4899',
    { en: 'Image Toolbox', vi: 'Xử lý Ảnh hàng loạt', es: 'Caja de Imágenes', zh: '图片批量处理工具', ja: '画像変換・圧縮ツール', ko: '이미지 일괄 변환기', fr: 'Boîte à Outils Image', de: 'Bild-Toolbox', pt: 'Ferramentas de Imagem', hi: 'इमेज टूलबॉक्स', id: 'Alat Gambar Batch', ar: 'أدوات الصور' },
    { en: 'Batch resize, compress, rotate, convert PNG/JPEG/WebP, and strip EXIF metadata locally.', vi: 'Đổi kích thước, nén, xoay, chuyển PNG/JPEG/WebP hàng loạt và xóa dữ liệu EXIF cục bộ.', es: 'Redimensiona, comprime, rota y convierte PNG/JPEG/WebP sin subir archivos.', zh: '批量缩放、压缩、旋转、转换 PNG/JPEG/WebP 并自动清除 EXIF 隐私信息。', ja: 'PNG/JPEG/WebPの一括変換・圧縮・リサイズ・回転・EXIF削除をローカル処理。', ko: 'PNG/JPEG/WebP 일괄 변환, 압축, 리사이즈, 회전 및 EXIF 제거.', fr: 'Redimensionnez, compressez et convertissez PNG/JPEG/WebP localement.', de: 'Bilder lokal skalieren, komprimieren und in PNG/JPEG/WebP umwandeln.', pt: 'Redimensione, comprima e converta PNG/JPEG/WebP localmente.', hi: 'PNG/JPEG/WebP को लोकल रीसाइज़, कंप्रेस और कन्वर्ट करें।', id: 'Ubah ukuran, kompres, dan konversi PNG/JPEG/WebP secara lokal.', ar: 'تغيير الحجم وضغط وتحويل PNG/JPEG/WebP محلياً بدون رفع.' },
    'image compressor, resize image, webp converter, strip exif'
  ),
  makeTool(
    'pdf', 'media', 'file', '#e11d48',
    { en: 'PDF Local Toolbox', vi: 'Xử lý PDF Cục bộ', es: 'Caja PDF Local', zh: '本地 PDF 工具箱', ja: 'ローカル PDF ツール', ko: '로컬 PDF 툴박스', fr: 'Boîte PDF Locale', de: 'Lokale PDF-Toolbox', pt: 'Caixa PDF Local', hi: 'लोकल PDF टूलबॉक्स', id: 'Alat PDF Lokal', ar: 'أدوات PDF المحلية' },
    { en: 'Merge multiple PDFs, split/extract pages, rotate, and reorder — 100% in your browser.', vi: 'Gộp nhiều file PDF, tách/trích xuất trang, xoay trang và sắp xếp lại 100% trên trình duyệt.', es: 'Une, divide, extrae y rota páginas PDF 100% en tu navegador.', zh: '在浏览器本地合并 PDF、拆分提取页面、旋转与排序，文件绝不上传。', ja: 'PDF結合・ページ抽出・回転をサーバー送信なしでブラウザ完結。', ko: 'PDF 병합, 페이지 추출, 회전을 서버 업로드 없이 브라우저에서 처리.', fr: 'Fusionnez, extrayez et pivotez vos PDF 100% localement.', de: 'PDFs lokal im Browser zusammenführen, teilen und drehen.', pt: 'Junte, divida e gire páginas PDF localmente no navegador.', hi: 'ब्राउज़र में PDF मर्ज, स्प्लिट और रोटेट करें।', id: 'Gabung, pisah, dan putar halaman PDF 100% lokal.', ar: 'دمج وتقسيم وتدوير ملفات PDF محلياً في المتصفح.' },
    'merge pdf local, split pdf, rotate pdf, free pdf tool no upload'
  ),
  makeTool(
    'qr', 'media', 'qr', '#0ea5e9',
    { en: 'QR Code Studio', vi: 'Tạo mã QR Miễn phí', es: 'Estudio de Códigos QR', zh: '二维码生成器', ja: 'QRコード作成ツール', ko: 'QR 코드 생성기', fr: 'Studio QR Code', de: 'QR-Code-Studio', pt: 'Gerador de QR Code', hi: 'QR कोड जनरेटर', id: 'Pembuat Kode QR', ar: 'منشئ رمز QR' },
    { en: 'Create custom QR codes for URLs, Wi-Fi login, and vCard contacts — export crisp PNG & SVG.', vi: 'Tạo mã QR cho liên kết, đăng nhập Wi-Fi và danh thiếp vCard — xuất ảnh PNG & SVG sắc nét.', es: 'Crea códigos QR para URL, Wi-Fi y vCard y descárgalos en PNG y SVG.', zh: '生成网址、Wi-Fi 登录与名片 vCard 二维码，支持自定义配色与 PNG/SVG 导出。', ja: 'URL・Wi-Fi・連絡先(vCard)のQRコードを作成しPNG/SVGで保存。', ko: 'URL, Wi-Fi, vCard QR 코드를 만들고 PNG/SVG로 저장하세요.', fr: 'Créez des QR codes URL, Wi-Fi et vCard en PNG et SVG.', de: 'QR-Codes für URL, WLAN und vCard als PNG & SVG erstellen.', pt: 'Crie QR Codes de URL, Wi-Fi e vCard em PNG e SVG.', hi: 'URL, Wi-Fi और vCard के लिए QR कोड बनाएं।', id: 'Buat kode QR untuk URL, Wi-Fi, dan vCard dalam PNG & SVG.', ar: 'أنشئ رموز QR للروابط والواي فاي وبطاقات الاتصال بصيغة PNG وSVG.' },
    'qr code generator, wifi qr code, vcard qr, svg qr'
  ),
  makeTool(
    'time', 'daily', 'clock', '#6366f1',
    { en: 'Time & Timestamp Toolbox', vi: 'Chuyển đổi Timestamp & Múi giờ', es: 'Conversor de Timestamp y Zonas', zh: '时间戳与时区转换器', ja: 'タイムスタンプ・時差変換', ko: '타임스탬프 & 시간대 변환기', fr: 'Convertisseur Timestamp & Fuseaux', de: 'Zeitstempel & Zeitzonen', pt: 'Conversor Timestamp e Fusos', hi: 'टाइमस्टैम्प और टाइमज़ोन टूल', id: 'Konverter Timestamp & Zona Waktu', ar: 'محول الطابع الزمني والمناطق' },
    { en: 'Live Unix epoch converter, ISO 8601 parser, world timezone table, and date difference calculator.', vi: 'Chuyển đổi Unix epoch trực tiếp, phân tích ISO 8601, bảng múi giờ thế giới và tính khoảng cách ngày.', es: 'Conversor Unix epoch, ISO 8601, tabla de husos horarios y diferencia de fechas.', zh: '实时 Unix 时间戳转换、ISO 8601 解析、全球时区对照与日期差计算。', ja: 'Unix時間・ISO 8601変換、世界時計、日数差計算をリアルタイム表示。', ko: '유닉스 타임스탬프, ISO 8601, 세계 시간대 및 날짜 차이 계산.', fr: 'Convertisseur Unix epoch, ISO 8601 et fuseaux horaires mondiaux.', de: 'Unix-Zeitstempel, ISO 8601, Weltzeituhr und Datumsrechner.', pt: 'Conversor Unix epoch, ISO 8601, fusos horários e cálculo de datas.', hi: 'Unix टाइमस्टैम्प, ISO 8601 और विश्व समय क्षेत्र कन्वर्टर।', id: 'Konverter Unix epoch, ISO 8601, zona waktu dunia, dan selisih tanggal.', ar: 'محول Unix epoch وISO 8601 والساعة العالمية وحاسبة التواريخ.' },
    'unix timestamp converter, epoch time, timezone converter, iso 8601'
  ),
  makeTool(
    'pass', 'daily', 'lock', '#10b981',
    { en: 'Password & Passphrase Gen', vi: 'Tạo Mật khẩu Mạnh', es: 'Generador de Contraseñas', zh: '强密码与口令生成器', ja: 'パスワード・パスフレーズ生成', ko: '강력한 비밀번호 생성기', fr: 'Générateur de Mots de Passe', de: 'Passwort-Generator', pt: 'Gerador de Senhas', hi: 'पासवर्ड जनरेटर', id: 'Generator Kata Sandi', ar: 'منشئ كلمات المرور' },
    { en: 'Cryptographically secure local passwords & memorable passphrases with entropy bits readout.', vi: 'Tạo mật khẩu ngẫu nhiên an toàn bằng Web Crypto API và cụm mật khẩu dễ nhớ kèm độ mạnh entropy.', es: 'Genera contraseñas criptográficamente seguras y frases memorables localmente.', zh: '基于浏览器加密随机数生成高强度密码与易记词组口令，实时显示熵值。', ja: '暗号学的に安全なパスワードと覚えやすいパスフレーズをローカル生成。', ko: '암호학적으로 안전한 비밀번호와 패스프레이즈를 로컬에서 생성.', fr: 'Générez des mots de passe sécurisés et phrases secrètes localement.', de: 'Kryptografisch sichere Passwörter & Passphrasen lokal erzeugen.', pt: 'Gere senhas seguras e frases memoráveis localmente.', hi: 'सुरक्षित पासवर्ड और पासफ़्रेज़ लोकल बनाएं।', id: 'Buat kata sandi aman secara kriptografis di browser.', ar: 'أنشئ كلمات مرور قوية وآمنة محلياً في المتصفح.' },
    'password generator, passphrase generator, strong password, web crypto'
  ),

  // Wave 3: Developer & Network/Realtime
  makeTool(
    'regex', 'dev', 'code', '#8b5cf6',
    { en: 'Regex Playground', vi: 'Kiểm thử Regex trực tuyến', es: 'Probador de Regex', zh: '正则表达式测试工具', ja: '正規表現テスター', ko: '정규표현식 테스터', fr: 'Testeur Regex', de: 'Regex-Tester', pt: 'Testador de Regex', hi: 'Regex प्लेग्राउंड', id: 'Regex Playground', ar: 'مختبر التعبيرات النمطية Regex' },
    { en: 'Test regular expressions with live match highlights, capture groups table, and common presets.', vi: 'Kiểm thử biểu thức chính quy (Regex) với tô sáng kết quả khớp trực tiếp và bảng nhóm bắt (capture groups).', es: 'Prueba expresiones regulares con resaltado en vivo y grupos de captura.', zh: '实时高亮匹配结果、查看捕获组表格并内置常用正则预设。', ja: '正規表現のリアルタイム一致ハイライトとキャプチャグループ一覧。', ko: '정규식 실시간 매칭 하이라이트 및 캡처 그룹 확인.', fr: 'Testez vos expressions régulières avec surlignage en direct.', de: 'Reguläre Ausdrücke live testen mit Treffer-Hervorhebung.', pt: 'Teste expressões regulares com destaque ao vivo.', hi: 'लाइव मैच हाइलाइट के साथ Regex टेस्ट करें।', id: 'Uji regex dengan sorotan hasil langsung dan grup tangkapan.', ar: 'اختبر التعبيرات النمطية Regex مع تمييز فوري للمطابقات.' },
    'regex tester, regular expression playground, regex match'
  ),
  makeTool(
    'log', 'dev', 'file', '#f59e0b',
    { en: 'Log Analyzer', vi: 'Phân tích File Log', es: 'Analizador de Logs', zh: '日志分析器', ja: 'ログ解析ツール', ko: '로그 분석기', fr: 'Analyseur de Logs', de: 'Log-Analyzer', pt: 'Analisador de Logs', hi: 'लॉग एनालाइज़र', id: 'Penganalisis Log', ar: 'محلل السجلات Log' },
    { en: 'Filter ERROR/WARN/INFO logs, group repeated error patterns, and export filtered reports locally.', vi: 'Lọc log ERROR/WARN/INFO, tự động gom nhóm lỗi lặp lại và xuất báo cáo ngay trên trình duyệt.', es: 'Filtra logs ERROR/WARN, agrupa errores similares y exporta reportes.', zh: '本地过滤 ERROR/WARN 日志、自动归类相似错误模式并导出报告。', ja: 'ERROR/WARNフィルタリング、類似エラーの自動グルーピング、レポート出力。', ko: 'ERROR/WARN 필터링, 유사 오류 자동 그룹화 및 리포트 내보내기.', fr: 'Filtrez ERROR/WARN, regroupez les erreurs similaires et exportez.', de: 'ERROR/WARN-Logs filtern, ähnliche Fehler gruppieren und exportieren.', pt: 'Filtre logs ERROR/WARN, agrupe erros e exporte relatórios.', hi: 'ERROR/WARN लॉग फ़िल्टर करें और समान त्रुटियों को समूहित करें।', id: 'Filter log ERROR/WARN, kelompokkan pola error, dan ekspor laporan.', ar: 'تصفية سجلات الأخطاء وتجميع الأنماط المتكررة وتصدير التقارير.' },
    'log analyzer, parse server logs, filter error logs'
  ),
  makeTool(
    'jwt', 'dev', 'lock', '#0284c7',
    { en: 'JWT & Encoding Toolbox', vi: 'Giải mã JWT, Base64 & Hash', es: 'Decodificador JWT y Hash', zh: 'JWT 解码与编解码工具', ja: 'JWTデコード・ハッシュ生成', ko: 'JWT 디코더 & 해시 도구', fr: 'Décodeur JWT & Encodage', de: 'JWT-Decoder & Hash-Tool', pt: 'Decodificador JWT e Hash', hi: 'JWT डिकोडर और हैश टूल', id: 'JWT Decoder & Hash', ar: 'فك تشفير JWT والتجزئة' },
    { en: 'Decode JWT headers/payloads locally, encode Base64/URL/Hex, compute SHA-256/512, and generate UUIDs.', vi: 'Giải mã JWT an toàn trên máy, mã hóa Base64/URL/Hex, tính băm SHA-256/512 và tạo UUID v4.', es: 'Decodifica JWT localmente, Base64/URL/Hex, SHA-256/512 y UUID v4.', zh: '本地安全解码 JWT、Base64/URL/Hex 编解码、SHA-256/512 哈希与 UUID 生成。', ja: 'JWTローカル解析、Base64/URL/Hex変換、SHA-256/512、UUID生成。', ko: 'JWT 로컬 디코딩, Base64/URL/Hex, SHA-256/512 해시 및 UUID 생성.', fr: 'Décodez JWT, Base64/Hex, SHA-256/512 et générez des UUID localement.', de: 'JWT lokal dekodieren, Base64/Hex, SHA-256/512 und UUIDs.', pt: 'Decodifique JWT, Base64/Hex, SHA-256/512 e gere UUIDs.', hi: 'लोकल JWT डिकोड, Base64/Hex, SHA-256 और UUID जनरेटर।', id: 'Dekode JWT lokal, Base64/URL/Hex, SHA-256/512, dan UUID v4.', ar: 'فك JWT محلياً، Base64 وSHA-256/512 وتوليد UUID.' },
    'jwt decoder, base64 encoder, sha256 generator, uuid generator'
  ),
  makeTool(
    'diff', 'dev', 'code', '#14b8a6',
    { en: 'Text & Code Diff Viewer', vi: 'So sánh Văn bản & Code Diff', es: 'Comparador de Texto y Código', zh: '文本与代码 Diff 对比', ja: 'テキスト・コード差分比較', ko: '텍스트 & 코드 Diff 비교', fr: 'Comparateur Diff Texte/Code', de: 'Text- & Code-Diff', pt: 'Comparador Diff Texto/Código', hi: 'टेक्स्ट और कोड Diff व्यूअर', id: 'Pembanding Teks & Kode Diff', ar: 'مقارنة النصوص والكود Diff' },
    { en: 'Compare two text or config snippets line-by-line with added/removed highlights and whitespace toggle.', vi: 'So sánh từng dòng hai đoạn văn bản hoặc file cấu hình với đánh dấu thêm/xóa trực quan.', es: 'Compara dos textos o códigos línea por línea con resaltado de cambios.', zh: '逐行对比两段文本或配置文件，清晰高亮新增与删除内容。', ja: '2つのテキストや設定ファイルを行単位で差分比較。', ko: '두 텍스트나 코드의 차이를 줄 단위로 비교하고 강조 표시.', fr: 'Comparez deux textes ou fichiers de configuration ligne par ligne.', de: 'Zwei Texte oder Konfigurationsdateien zeilenweise vergleichen.', pt: 'Compare dois textos ou códigos linha por linha.', hi: 'दो टेक्स्ट या कोड की लाइन-बाय-लाइन तुलना करें।', id: 'Bandingkan dua teks atau kode baris demi baris.', ar: 'قارن بين نصين أو ملفين سطراً بسطر مع تمييز الفروق.' },
    'text diff, code diff viewer, compare text online'
  ),
  makeTool(
    'cron', 'dev', 'clock', '#0ea5e9',
    { en: 'Cron Expression Builder', vi: 'Tạo biểu thức Cron', es: 'Generador de Cron', zh: 'Cron 表达式生成器', ja: 'Cron 式ビルダー', ko: 'Cron 표현식 빌더', fr: 'Générateur Cron', de: 'Cron-Generator', pt: 'Gerador de Cron', hi: 'Cron एक्सप्रेशन बिल्डर', id: 'Pembuat Ekspresi Cron', ar: 'منشئ تعبيرات Cron' },
    { en: 'Build and validate 5-field cron schedules with instant next 10 run timestamps in Local & UTC.', vi: 'Xây dựng và kiểm tra lịch chạy Cron 5 trường kèm 10 thời điểm chạy tiếp theo (Local & UTC).', es: 'Crea expresiones cron y visualiza las próximas 10 ejecuciones en local y UTC.', zh: '构建并校验 5 字段 Cron 表达式，实时预览未来 10 次执行时间。', ja: '5フィールドCron式を検証し次回10回の実行時刻(ローカル/UTC)を表示。', ko: '5필드 Cron 표현식 검증 및 다음 10회 실행 시간(로컬/UTC) 미리보기.', fr: 'Créez des expressions cron et voyez les 10 prochaines exécutions.', de: 'Cron-Ausdrücke prüfen und die nächsten 10 Laufzeiten anzeigen.', pt: 'Crie expressões cron e veja as próximas 10 execuções.', hi: 'Cron शेड्यूल बनाएं और अगले 10 रन टाइम देखें।', id: 'Buat ekspresi cron dan lihat 10 jadwal eksekusi berikutnya.', ar: 'أنشئ تعبيرات Cron واعرض أوقات التشغيل العشرة القادمة.' },
    'cron expression generator, crontab tester, next cron runs'
  ),
  makeTool(
    'ip', 'network', 'net', '#0284c7',
    { en: 'IP & Subnet Calculator', vi: 'Tính toán IP & Subnet CIDR', es: 'Calculadora IP y Subred CIDR', zh: 'IP 与子网掩码计算器', ja: 'IP・サブネット計算機', ko: 'IP & 서브넷 계산기', fr: 'Calculateur IP & Sous-réseau', de: 'IP- & Subnetz-Rechner', pt: 'Calculadora IP e Sub-rede', hi: 'IP और सबनेट कैलकुलेटर', id: 'Kalkulator IP & Subnet', ar: 'حاسبة IP والشبكات الفرعية' },
    { en: 'Calculate IPv4 CIDR network, broadcast, usable host range, subnet/wildcard mask, and binary view.', vi: 'Tính địa chỉ mạng, broadcast, dải IP khả dụng, subnet mask, wildcard và dạng nhị phân IPv4 CIDR.', es: 'Calcula red IPv4 CIDR, broadcast, rango de hosts, máscara y binario.', zh: '计算 IPv4 CIDR 网络地址、广播地址、可用主机范围、掩码与二进制表示。', ja: 'IPv4 CIDRのネットワーク・ブロードキャスト・利用可能ホスト範囲・2進数を計算。', ko: 'IPv4 CIDR 네트워크, 브로드캐스트, 호스트 범위 및 2진수 계산.', fr: 'Calculez réseau IPv4 CIDR, broadcast, masque et plage d’hôtes.', de: 'IPv4 CIDR Netzwerk, Broadcast, Host-Bereich und Binärdarstellung berechnen.', pt: 'Calcule rede IPv4 CIDR, broadcast, máscara e faixa de hosts.', hi: 'IPv4 CIDR नेटवर्क, ब्रॉडकास्ट और होस्ट रेंज की गणना करें।', id: 'Hitung jaringan IPv4 CIDR, broadcast, rentang host, dan biner.', ar: 'احسب عنوان الشبكة والبث ونطاق المضيفين لشبكات IPv4 CIDR.' },
    'ip subnet calculator, cidr calculator, subnet mask'
  ),
  makeTool(
    'webrtc', 'network', 'net', '#6366f1',
    { en: 'WebRTC & ICE Tester', vi: 'Kiểm tra WebRTC, STUN & Webcam', es: 'Probador WebRTC e ICE', zh: 'WebRTC 与 ICE/STUN 测试', ja: 'WebRTC・ICE・カメラテスト', ko: 'WebRTC & ICE 테스터', fr: 'Testeur WebRTC & ICE', de: 'WebRTC- & ICE-Tester', pt: 'Testador WebRTC e ICE', hi: 'WebRTC और ICE टेस्टर', id: 'Penguji WebRTC & ICE', ar: 'اختبار WebRTC وICE' },
    { en: 'Inspect STUN/ICE candidates (host/srflx/relay) and test webcam resolution & frame rate locally.', vi: 'Kiểm tra ứng viên STUN/ICE (host/srflx/relay) và kiểm tra độ phân giải, FPS của webcam cục bộ.', es: 'Prueba candidatos STUN/ICE y verifica resolución y FPS de tu webcam.', zh: '测试 STUN/ICE 候选地址（host/srflx/relay）并检测摄像头分辨率与帧率。', ja: 'STUN/ICE候補の収集とWebカメラ解像度・FPSをローカル検証。', ko: 'STUN/ICE 후보 수집 및 웹캠 해상도/FPS를 브라우저에서 테스트.', fr: 'Testez les candidats STUN/ICE et la résolution/FPS de votre webcam.', de: 'STUN/ICE-Kandidaten sammeln und Webcam-Auflösung/FPS prüfen.', pt: 'Teste candidatos STUN/ICE e resolução/FPS da webcam.', hi: 'STUN/ICE कैंडिडेट और वेबकैम रेज़ोल्यूशन/FPS जांचें।', id: 'Uji kandidat STUN/ICE serta resolusi dan FPS webcam.', ar: 'اختبر مرشحات STUN/ICE ودقة الكاميرا ومعدل الإطارات محلياً.' },
    'webrtc test, stun ice candidate tester, webcam fps test'
  ),
  makeTool(
    'sip', 'network', 'net', '#0891b2',
    { en: 'SIP / SDP / RTP Inspector', vi: 'Phân tích SDP / SIP / RTP', es: 'Inspector SIP / SDP / RTP', zh: 'SIP / SDP / RTP 解析器', ja: 'SIP / SDP / RTP 解析ツール', ko: 'SIP / SDP / RTP 분석기', fr: 'Inspecteur SIP / SDP / RTP', de: 'SIP- / SDP- / RTP-Inspektor', pt: 'Inspetor SIP / SDP / RTP', hi: 'SIP / SDP / RTP इंस्पेक्टर', id: 'Inspektor SIP / SDP / RTP', ar: 'محلل SIP وSDP وRTP' },
    { en: 'Parse raw SDP/SIP offers to inspect audio/video media lines, codecs (Opus/H.264/VP8), and ICE candidates.', vi: 'Phân tích gói SDP/SIP thô để xem danh sách codec (Opus, H.264, VP8), cổng media và ICE candidates.', es: 'Analiza SDP/SIP para ver líneas multimedia, códecs y candidatos ICE.', zh: '解析原始 SDP/SIP 报文，清晰列出音视频轨道、编解码器与 ICE 候选。', ja: 'SDP/SIPからメディア行・コーデック(Opus/H.264/VP8)・ICE候補を解析。', ko: 'SDP/SIP에서 미디어 트랙, 코덱(Opus/H.264/VP8), ICE 후보를 파싱.', fr: 'Analysez les SDP/SIP : pistes média, codecs et candidats ICE.', de: 'SDP/SIP-Nachrichten parsen: Codecs, Media-Tracks und ICE-Kandidaten.', pt: 'Analise SDP/SIP: codecs, faixas de mídia e candidatos ICE.', hi: 'SDP/SIP से ऑडियो/वीडियो कोडेक्स और ICE कैंडिडेट्स पार्स करें।', id: 'Urai SDP/SIP untuk memeriksa trek media, codec, dan kandidat ICE.', ar: 'تحليل حزم SDP/SIP لعرض الترميزات ومرشحات ICE.' },
    'sdp parser, sip inspector, webrtc sdp analyzer, rtp codecs'
  ),

  // Wave 4: Remaining Audio, Media, Design, SQL/API, Productivity
  makeTool(
    'speaker', 'audio', 'wave', '#06b6d4',
    { en: 'Speaker & Headphones Tester', vi: 'Kiểm tra Loa & Tai nghe L/R', es: 'Probador de Altavoces L/R', zh: '扬声器与耳机左右声道测试', ja: 'スピーカー・ヘッドホンテスト', ko: '스피커 & 헤드폰 좌우 테스트', fr: 'Testeur Haut-parleurs L/R', de: 'Lautsprecher- & Kopfhörer-Test', pt: 'Testador de Alto-falantes L/R', hi: 'स्पीकर और हेडफ़ोन टेस्टर', id: 'Tes Speaker & Headphone L/R', ar: 'اختبار السماعات اليمين واليسار' },
    { en: 'Verify Left/Right stereo channels, sub-bass response (60 Hz), and 20 Hz–20 kHz frequency sweep.', vi: 'Kiểm tra kênh trái/phải (Left/Right), âm trầm bass 60 Hz và quét dải tần 20 Hz–20 kHz.', es: 'Verifica canales izquierdo/derecho, graves y barrido de 20 Hz a 20 kHz.', zh: '检测左右立体声声道、60 Hz 低音响应以及 20 Hz–20 kHz 全频段扫频。', ja: '左右ステレオ確認、低音(60Hz)テスト、20Hz〜20kHzスイープ再生。', ko: '좌/우 스테레오 채널, 60Hz 저음 및 20Hz-20kHz 주파수 스윕 테스트.', fr: 'Testez les canaux gauche/droite, les basses et le balayage 20 Hz–20 kHz.', de: 'Links/Rechts-Stereo, Bass (60 Hz) und 20 Hz–20 kHz Sweep testen.', pt: 'Teste canais esquerdo/direito, graves e varredura 20 Hz–20 kHz.', hi: 'लेफ्ट/राइट स्टीरियो, बेस और 20Hz-20kHz स्वीप टेस्ट करें।', id: 'Uji saluran kiri/kanan, bass 60 Hz, dan sapuan 20 Hz–20 kHz.', ar: 'اختبر القنوات اليسرى واليمنى والباص ومسح الترددات.' },
    'speaker test, left right headphone test, stereo test, frequency sweep'
  ),
  makeTool(
    'tone', 'audio', 'wave', '#7c3aed',
    { en: 'Tone & Noise Generator', vi: 'Tạo Sóng âm & Tiếng ồn trắng', es: 'Generador de Tonos y Ruido', zh: '音频发生器与白噪音', ja: 'トーン・ノイズジェネレーター', ko: '주파수 톤 & 백색소음 생성기', fr: 'Générateur de Sons & Bruit', de: 'Ton- & Rauschgenerator', pt: 'Gerador de Tons e Ruído', hi: 'टोन और नॉइज़ जनरेटर', id: 'Generator Nada & White Noise', ar: 'مولد النغمات والضوضاء البيضاء' },
    { en: 'Generate pure Sine, Square, Triangle, Sawtooth tones (20–4000 Hz) plus White, Pink, and Brown noise.', vi: 'Tạo âm thanh sóng Sine/Square/Triangle/Sawtooth (20–4000 Hz) và tiếng ồn trắng/hồng/nâu.', es: 'Genera ondas seno/cuadrada/sierra y ruido blanco, rosa y marrón.', zh: '生成正弦波、方波、三角波、锯齿波（20–4000 Hz）以及白/粉/棕噪音。', ja: 'サイン波・矩形波・三角波・ノコギリ波およびホワイト/ピンク/ブラウンノイズ生成。', ko: '사인/사각/삼각/톱니파 및 화이트/핑크/브라운 노이즈 생성.', fr: 'Générez ondes sinusoïdales et bruits blanc, rose et brun.', de: 'Sinus-, Rechteck-, Sägezahntöne sowie Weißes/Rosa/Braunes Rauschen.', pt: 'Gere ondas senoidais e ruído branco, rosa e marrom.', hi: 'साइन/स्क्वायर टोन और व्हाइट/पिंक/ब्राउन नॉइज़ बनाएं।', id: 'Buat nada sinus/kotak dan white/pink/brown noise.', ar: 'توليد موجات صوتية وضوضاء بيضاء ووردية وبنية.' },
    'tone generator, frequency generator hz, white noise, pink noise, brown noise'
  ),
  makeTool(
    'srt', 'audio', 'film', '#f97316',
    { en: 'Subtitle (SRT/VTT) Toolbox', vi: 'Chỉnh sửa & Chuyển Phụ đề SRT/VTT', es: 'Editor de Subtítulos SRT/VTT', zh: '字幕 SRT/VTT 时间轴调整与转换', ja: '字幕(SRT/VTT)同期・変換', ko: '자막(SRT/VTT) 싱크 & 변환기', fr: 'Boîte à Outils Sous-titres SRT/VTT', de: 'Untertitel-Tool (SRT/VTT)', pt: 'Ferramenta de Legendas SRT/VTT', hi: 'सबटाइटल (SRT/VTT) टूलबॉक्स', id: 'Alat Subtitle SRT/VTT', ar: 'أدوات الترجمة SRT وVTT' },
    { en: 'Shift subtitle timing by ±milliseconds, convert SRT ↔ WebVTT, and strip HTML tags locally.', vi: 'Dịch thời gian phụ đề (±ms), chuyển đổi SRT ↔ WebVTT và xóa thẻ HTML cục bộ.', es: 'Desplaza tiempos de subtítulos (±ms), convierte SRT ↔ VTT y limpia HTML.', zh: '一键平移字幕时间轴（±毫秒）、SRT 与 WebVTT 互转以及清理 HTML 标签。', ja: '字幕のタイミング調整(±ms)、SRT↔WebVTT変換、HTMLタグ除去。', ko: '자막 싱크 이동(±ms), SRT↔WebVTT 변환 및 HTML 태그 제거.', fr: 'Décalez les sous-titres (±ms) et convertissez SRT ↔ WebVTT.', de: 'Untertitel-Timing verschieben (±ms) und SRT ↔ WebVTT konvertieren.', pt: 'Ajuste o tempo de legendas (±ms) e converta SRT ↔ WebVTT.', hi: 'सबटाइटल टाइमिंग शिफ्ट करें और SRT को VTT में बदलें।', id: 'Geser waktu subtitle (±ms) dan konversi SRT ↔ WebVTT.', ar: 'تعديل توقيت الترجمة وتحويل SRT إلى WebVTT محلياً.' },
    'srt to vtt, shift subtitle timing, sync srt online'
  ),
  makeTool(
    'audio', 'audio', 'wave', '#059669',
    { en: 'Audio Toolbox (WAV Resampler)', vi: 'Chuyển đổi Âm thanh WAV / Resample', es: 'Conversor Audio WAV y Resampler', zh: '音频重采样与 WAV 转换器', ja: '音声WAV変換・リサンプラー', ko: '오디오 WAV 변환 & 리샘플러', fr: 'Convertisseur Audio WAV', de: 'Audio-WAV-Konverter', pt: 'Conversor de Áudio WAV', hi: 'ऑडियो WAV कन्वर्टर', id: 'Konverter Audio WAV', ar: 'محول الصوت WAV' },
    { en: 'Convert MP3/OGG/FLAC/WAV to PCM WAV, resample (8–48 kHz), mix Mono/Stereo, and normalize peak locally.', vi: 'Chuyển đổi MP3/OGG/FLAC sang WAV, đổi tần số lấy mẫu (8–48 kHz), trộn Mono/Stereo và chuẩn hóa âm lượng.', es: 'Convierte audio a WAV, cambia frecuencia (8–48 kHz), mezcla Mono/Estéreo y normaliza.', zh: '本地转换 MP3/OGG/FLAC 为 WAV，调整采样率（8–48 kHz）、单双声道与峰值归一化。', ja: 'ローカルでWAV変換・サンプルレート変更(8〜48kHz)・モノラル化・ノーマライズ。', ko: 'MP3/OGG/FLAC을 WAV로 변환, 샘플레이트 변경 및 노멀라이즈.', fr: 'Convertissez en WAV, rééchantillonnez (8–48 kHz) et normalisez localement.', de: 'Audio lokal in WAV konvertieren, resamplen (8–48 kHz) und normalisieren.', pt: 'Converta para WAV, reamostre (8–48 kHz) e normalize localmente.', hi: 'ऑडियो को WAV में बदलें और सैंपल रेट एडजस्ट करें।', id: 'Konversi audio ke WAV, ubah sample rate, dan normalisasi lokal.', ar: 'تحويل الصوت إلى WAV وتغيير معدل العينة محلياً.' },
    'wav converter, audio resampler, stereo to mono, normalize audio'
  ),
  makeTool(
    'media', 'audio', 'film', '#dc2626',
    { en: 'Media / Codec Inspector', vi: 'Kiểm tra Codec Video & Âm thanh', es: 'Inspector de Códecs y Media', zh: '音视频编码/媒体信息分析器', ja: '動画・音声コーデック解析', ko: '미디어 & 코덱 분석기', fr: 'Inspecteur Média & Codecs', de: 'Medien- & Codec-Inspektor', pt: 'Inspetor de Mídia e Codecs', hi: 'मीडिया और कोडेक इंस्पेक्टर', id: 'Inspektor Media & Codec', ar: 'فاحص الوسائط والترميز' },
    { en: 'Inspect local MP4/WebM/MOV/MKV files for resolution, duration, bitrate, and H.264/H.265/AV1/Opus FourCC.', vi: 'Kiểm tra file video/âm thanh cục bộ: độ phân giải, thời lượng, bitrate và codec H.264/H.265/AV1/Opus.', es: 'Inspecciona archivos MP4/WebM/MKV localmente: resolución, bitrate y códecs.', zh: '无需上传即可查看本地 MP4/WebM/MKV 的分辨率、时长、码率与 H.264/H.265/AV1 编码。', ja: 'MP4/WebM/MKVの解像度・ビットレート・H.264/H.265/AV1コーデックをローカル解析。', ko: 'MP4/WebM/MKV 해상도, 비트레이트, H.264/H.265/AV1 코덱 로컬 확인.', fr: 'Inspectez résolution, débit et codecs H.264/H.265/AV1 sans upload.', de: 'Lokale Videos auf Auflösung, Bitrate und H.264/H.265/AV1 prüfen.', pt: 'Inspecione resolução, bitrate e codecs H.264/H.265/AV1 localmente.', hi: 'लोकल वीडियो का रेज़ोल्यूशन, बिटरेट और कोडेक जांचें।', id: 'Periksa resolusi, bitrate, dan codec H.264/H.265/AV1 secara lokal.', ar: 'فحص دقة الفيديو ومعدل البت وترميزات H.264/H.265/AV1 محلياً.' },
    'media inspector, video codec checker, h264 h265 av1 info'
  ),
  makeTool(
    'svg', 'media', 'img', '#0ea5e9',
    { en: 'SVG Optimizer & Icon Pack', vi: 'Tối ưu SVG & Xuất Icon PNG', es: 'Optimizador SVG e Iconos PNG', zh: 'SVG 压缩与图标 PNG 导出', ja: 'SVG最適化・アイコンPNG出力', ko: 'SVG 최적화 & 아이콘 PNG 변환', fr: 'Optimiseur SVG & Pack Icônes', de: 'SVG-Optimierer & Icon-Export', pt: 'Otimizador SVG e Ícones PNG', hi: 'SVG ऑप्टिमाइज़र और आइकन पैक', id: 'Pengoptimal SVG & Ekspor PNG', ar: 'محسّن SVG وتصدير الأيقونات' },
    { en: 'Minify SVG markup, preview at 16/32/64/128 px, and export crisp PNG app icons locally.', vi: 'Nén gọn mã SVG, xem trước ở 16/32/64/128 px và xuất icon PNG sắc nét ngay trên trình duyệt.', es: 'Optimiza SVG, previsualiza tamaños y exporta iconos PNG.', zh: '压缩精简 SVG 代码，预览多尺寸效果并一键导出 32–512px PNG 图标。', ja: 'SVGを軽量化し各サイズでプレビュー、PNGアイコンを出力。', ko: 'SVG를 최소화하고 16~512px PNG 아이콘으로 내보내기.', fr: 'Minifiez vos SVG et exportez des icônes PNG 32 à 512 px.', de: 'SVG-Code minimieren und PNG-Icons (32–512 px) exportieren.', pt: 'Otimize SVGs e exporte ícones PNG de 32 a 512 px.', hi: 'SVG को ऑप्टिमाइज़ करें और PNG आइकन एक्सपोर्ट करें।', id: 'Perkecil SVG dan ekspor ikon PNG 32–512 px secara lokal.', ar: 'ضغط ملفات SVG وتصدير أيقونات PNG بدقات متعددة.' },
    'svg optimizer, svg to png, app icon generator'
  ),
  makeTool(
    'color', 'media', 'img', '#d946ef',
    { en: 'Color & CSS Palette Tool', vi: 'Bảng màu & Kiểm tra Tương phản WCAG', es: 'Color, Contraste WCAG y CSS', zh: '配色、格式转换与 WCAG 对比度', ja: 'カラー変換・WCAGコントラスト', ko: '색상 변환 & WCAG 대비 검사기', fr: 'Couleurs, Contraste WCAG & CSS', de: 'Farben, WCAG-Kontrast & CSS', pt: 'Cores, Contraste WCAG e CSS', hi: 'कलर और WCAG कॉन्ट्रास्ट टूल', id: 'Alat Warna & Kontras WCAG', ar: 'أداة الألوان وتباين WCAG' },
    { en: 'Convert HEX/RGB/HSL, check WCAG AA/AAA text contrast ratio, and build CSS gradients.', vi: 'Chuyển đổi HEX/RGB/HSL, kiểm tra tỷ lệ tương phản chữ WCAG AA/AAA và tạo CSS gradient.', es: 'Convierte HEX/RGB/HSL, verifica contraste WCAG AA/AAA y crea gradientes CSS.', zh: 'HEX/RGB/HSL 互转、WCAG AA/AAA 文字对比度检测与 CSS 渐变生成。', ja: 'HEX/RGB/HSL変換、WCAG AA/AAAコントラスト比判定、CSSグラデーション作成。', ko: 'HEX/RGB/HSL 변환, WCAG AA/AAA 명암비 검사 및 CSS 그라데이션.', fr: 'Convertissez HEX/RGB/HSL et vérifiez le contraste WCAG AA/AAA.', de: 'HEX/RGB/HSL umrechnen, WCAG-Kontrast prüfen und CSS-Verläufe bauen.', pt: 'Converta HEX/RGB/HSL e valide contraste WCAG AA/AAA.', hi: 'HEX/RGB/HSL बदलें और WCAG कॉन्ट्रास्ट जांचें।', id: 'Konversi HEX/RGB/HSL dan cek rasio kontras WCAG AA/AAA.', ar: 'تحويل الألوان وفحص تباين WCAG AA/AAA وتوليد تدرجات CSS.' },
    'color converter, wcag contrast checker, hex rgb hsl, css gradient'
  ),
  makeTool(
    'sql', 'dev', 'code', '#2563eb',
    { en: 'SQL Formatter', vi: 'Định dạng SQL đẹp mắt', es: 'Formateador SQL', zh: 'SQL 格式化工具', ja: 'SQL フォーマッター', ko: 'SQL 포맷터', fr: 'Formateur SQL', de: 'SQL-Formatter', pt: 'Formatador SQL', hi: 'SQL फ़ॉर्मेटर', id: 'SQL Formatter', ar: 'منسق SQL' },
    { en: 'Beautify, uppercase keywords, indent clauses, or minify SQL queries instantly in your browser.', vi: 'Định dạng gọn gàng, viết hoa từ khóa và thụt lề câu lệnh SQL hoặc nén gọn ngay trên trình duyệt.', es: 'Formatea y embellece consultas SQL al instante en tu navegador.', zh: '一键美化 SQL 查询语句、规范关键字大写缩进或压缩 SQL。', ja: 'SQLクエリの整形・キーワード大文字化・圧縮をブラウザで即実行。', ko: 'SQL 쿼리를 깔끔하게 포맷팅하거나 한 줄로 압축하세요.', fr: 'Formatez, indentez ou minifiez vos requêtes SQL localement.', de: 'SQL-Abfragen im Browser formatieren oder minimieren.', pt: 'Formate, indente ou minifique consultas SQL localmente.', hi: 'SQL क्वेरी को सुंदर फ़ॉर्मेट या मिनिफ़ाई करें।', id: 'Rapikan atau perkecil query SQL langsung di browser.', ar: 'تنسيق وتجميل استعلامات SQL فوراً في المتصفح.' },
    'sql formatter, sql beautifier, format sql online'
  ),
  makeTool(
    'api', 'dev', 'net', '#0ea5e9',
    { en: 'API & cURL Builder', vi: 'Kiểm thử API & Tạo lệnh cURL', es: 'Probador API y Generador cURL', zh: 'API 测试与 cURL 生成器', ja: 'APIテスター・cURL生成', ko: 'API 테스터 & cURL 빌더', fr: 'Testeur API & Générateur cURL', de: 'API-Tester & cURL-Builder', pt: 'Testador API e Gerador cURL', hi: 'API और cURL बिल्डर', id: 'API & cURL Builder', ar: 'اختبار API ومنشئ cURL' },
    { en: 'Build HTTP requests with custom headers & JSON body, test CORS-enabled endpoints, and copy cURL.', vi: 'Tạo yêu cầu HTTP với Header & JSON body, gửi thử nghiệm và tự động tạo câu lệnh cURL.', es: 'Construye peticiones HTTP, prueba APIs y genera comandos cURL.', zh: '构建 HTTP 请求、管理 Header 与 JSON 请求体并一键生成 cURL 命令。', ja: 'HTTPリクエスト送信とcURLコマンド生成をブラウザで完結。', ko: 'HTTP 요청 테스트 및 cURL 명령어 자동 생성.', fr: 'Testez vos requêtes HTTP et générez les commandes cURL.', de: 'HTTP-Anfragen testen und fertige cURL-Befehle kopieren.', pt: 'Monte requisições HTTP, teste endpoints e copie comandos cURL.', hi: 'HTTP रिक्वेस्ट बनाएं और cURL कमांड कॉपी करें।', id: 'Buat permintaan HTTP, uji endpoint, dan salin perintah cURL.', ar: 'أنشئ طلبات HTTP وانسخ أوامر cURL بسهولة.' },
    'api tester, curl builder, rest client online, http request'
  ),
  makeTool(
    'md', 'daily', 'file', '#4f46e5',
    { en: 'Markdown Editor & PDF', vi: 'Soạn thảo Markdown & Xuất PDF', es: 'Editor Markdown y PDF', zh: 'Markdown 编辑器与 PDF 导出', ja: 'Markdownエディタ・PDF出力', ko: '마크다운 편집기 & PDF 저장', fr: 'Éditeur Markdown & PDF', de: 'Markdown-Editor & PDF', pt: 'Editor Markdown e PDF', hi: 'मार्कडाउन एडिटर और PDF', id: 'Editor Markdown & PDF', ar: 'محرر Markdown وتصدير PDF' },
    { en: 'Clean split-pane Markdown editor with live preview, word count, HTML copy, and Print-to-PDF.', vi: 'Trình soạn thảo Markdown 2 cột xem trước trực tiếp, đếm từ, sao chép HTML và in ra PDF sạch đẹp.', es: 'Editor Markdown con vista previa en vivo y exportación limpia a PDF.', zh: '双栏实时预览 Markdown 编辑器，支持字数统计、复制 HTML 与纯净打印 PDF。', ja: 'リアルタイムプレビュー付きMarkdownエディタ。そのままPDF保存可能。', ko: '실시간 미리보기 마크다운 편집기 및 깔끔한 PDF 인쇄 지원.', fr: 'Éditeur Markdown en direct avec export PDF propre.', de: 'Markdown-Editor mit Live-Vorschau und sauberem PDF-Druck.', pt: 'Editor Markdown ao vivo com exportação limpa para PDF.', hi: 'लाइव प्रीव्यू मार्कडाउन एडिटर और PDF एक्सपोर्ट।', id: 'Editor Markdown dengan pratinjau langsung dan ekspor PDF.', ar: 'محرر Markdown بمعاينة مباشرة وتصدير نظيف إلى PDF.' },
    'markdown editor, markdown to pdf, live markdown preview'
  ),
  makeTool(
    'unit', 'daily', 'table', '#0d9488',
    { en: 'Unit & Data Size Converter', vi: 'Chuyển đổi Dung lượng & Tốc độ mạng', es: 'Conversor de Datos y Unidades', zh: '数据大小与传输时间换算', ja: 'データ容量・転送時間計算', ko: '데이터 크기 & 전송 시간 계산기', fr: 'Convertisseur Données & Unités', de: 'Datengrößen- & Einheitenrechner', pt: 'Conversor de Dados e Unidades', hi: 'डेटा साइज और यूनिट कन्वर्टर', id: 'Konverter Ukuran Data & Unit', ar: 'محول حجم البيانات والوحدات' },
    { en: 'Convert KB/MB/MiB/GB/GiB, estimate file transfer time by Mbps, and convert °C/°F/K.', vi: 'Đổi KB/MB/MiB/GB/GiB, ước tính thời gian tải theo tốc độ Mbps và đổi nhiệt độ °C/°F/K.', es: 'Convierte MB/MiB/GB/GiB, calcula tiempo de descarga por Mbps y temperaturas.', zh: '换算 KB/MB/MiB/GB/GiB、按 Mbps 计算传输耗时以及温度单位换算。', ja: 'MB/MiB/GB/GiB変換、Mbps転送時間計算、温度(°C/°F/K)変換。', ko: 'MB/MiB/GB/GiB 변환, Mbps 전송 시간 및 온도 단위 계산.', fr: 'Convertissez Mo/Mio/Go/Gio et estimez le temps de transfert.', de: 'MB/MiB/GB/GiB umrechnen und Übertragungszeit nach Mbps berechnen.', pt: 'Converta MB/MiB/GB/GiB e calcule tempo de download por Mbps.', hi: 'MB/GB/GiB कन्वर्ट करें और डाउनलोड समय निकालें।', id: 'Konversi MB/MiB/GB/GiB dan hitung waktu transfer Mbps.', ar: 'تحويل أحجام البيانات وحساب وقت النقل حسب سرعة الإنترنت.' },
    'data size converter, mb to mib, download time calculator, celsius fahrenheit'
  ),
  makeTool(
    'expense', 'daily', 'table', '#16a34a',
    { en: 'Simple Expense Tracker', vi: 'Quản lý Thu Chi Cá nhân', es: 'Control de Gastos Simple', zh: '极简本地记账本', ja: 'シンプル家計簿（ローカル保存）', ko: '간편 로컬 가계부', fr: 'Suivi de Dépenses Local', de: 'Einfacher Ausgaben-Tracker', pt: 'Controle de Gastos Local', hi: 'सरल खर्च ट्रैकर', id: 'Pencatat Pengeluaran Lokal', ar: 'متتبع المصاريف البسيط' },
    { en: 'Offline-first income & expense log stored only in your browser with balance summary and CSV export.', vi: 'Ghi chép thu chi ngoại tuyến lưu hoàn toàn trên trình duyệt của bạn kèm tổng kết số dư và xuất CSV.', es: 'Registra ingresos y gastos sin cuenta ni servidor, con exportación a CSV.', zh: '免登录离线收支记账本，数据仅保存在浏览器本地，支持一键导出 CSV。', ja: 'ログイン不要・ブラウザローカル保存の収支メモ。CSV出力対応。', ko: '로그인 없이 브라우저에만 저장되는 오프라인 가계부 및 CSV 내보내기.', fr: 'Suivez vos revenus et dépenses hors ligne avec export CSV.', de: 'Offline-Einnahmen- und Ausgabenbuch lokal im Browser mit CSV-Export.', pt: 'Controle receitas e despesas offline no navegador com exportação CSV.', hi: 'ऑफ़लाइन आय और खर्च लॉग, CSV एक्सपोर्ट के साथ।', id: 'Catat pemasukan & pengeluaran offline di browser dengan ekspor CSV.', ar: 'سجل الدخل والمصاريف محلياً بدون حساب مع تصدير CSV.' },
    'simple expense tracker, offline budget app, local expense csv'
  ),
];
