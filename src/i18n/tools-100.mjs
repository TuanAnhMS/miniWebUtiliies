// 100 additional browser-only tools (bringing MiniWebUtilities to 131 live tools).
// Every tool has structured SEO metadata across all 21 supported locales.

const W21 = {
  en: { suf: 'Free Online Tool (100% Local)', g: (n) => [`Open ${n} directly in your browser — no sign-up required.`, 'Enter data or select local files to process instantly.', 'Copy or download the result privately on your device.'], q: (n) => `Is ${n} free and private?`, a: 'Yes! 100% free, ad-free, and runs locally in your browser with zero uploads.' },
  vi: { suf: 'Công cụ trực tuyến miễn phí (100% Cục bộ)', g: (n) => [`Mở ${n} ngay trên trình duyệt — không cần cài đặt.`, 'Nhập dữ liệu hoặc chọn tệp từ máy để xử lý tức thì.', 'Sao chép hoặc tải xuống kết quả an toàn tuyệt đối.'], q: (n) => `${n} có miễn phí và bảo mật không?`, a: 'Có! Miễn phí 100%, không quảng cáo, xử lý hoàn toàn trên thiết bị của bạn.' },
  zh: { suf: '免费在线工具（100% 本地）', g: (n) => [`在浏览器中直接打开${n}。`, '输入内容或选择本地文件即时处理。', '复制或下载结果，数据不离开本机。'], q: (n) => `${n}免费且安全吗？`, a: '是的，完全免费、无广告，所有处理均在本地浏览器完成。' },
  'zh-tw': { suf: '免費線上工具（100% 本機處理）', g: (n) => [`在瀏覽器中直接開啟${n}。`, '輸入內容或選擇本機檔案即時處理。', '複製或下載結果，資料完全留在本機。'], q: (n) => `${n}免費且安全嗎？`, a: '是的，完全免費、無廣告，所有運算皆在瀏覽器本機執行。' },
  de: { suf: 'Kostenloses Online-Tool (100% Lokal)', g: (n) => [`${n} direkt im Browser öffnen.`, 'Daten eingeben oder lokale Datei wählen.', 'Ergebnis sofort kopieren oder herunterladen.'], q: (n) => `Ist ${n} kostenlos und privat?`, a: 'Ja, 100% kostenlos, werbefrei und vollständig lokal im Browser.' },
  fr: { suf: 'Outil en Ligne Gratuit (100% Local)', g: (n) => [`Ouvrez ${n} dans votre navigateur.`, 'Saisissez vos données ou choisissez un fichier local.', 'Copiez ou téléchargez le résultat en toute confidentialité.'], q: (n) => `${n} est-il gratuit et privé ?`, a: 'Oui, 100% gratuit, sans pub et entièrement local.' },
  ru: { suf: 'Бесплатный онлайн-инструмент (100% локально)', g: (n) => [`Откройте ${n} прямо в браузере.`, 'Введите данные или выберите локальный файл.', 'Скопируйте или скачайте результат.'], q: (n) => `${n} бесплатен и безопасен?`, a: 'Да, полностью бесплатно и без отправки данных на сервер.' },
  hi: { suf: 'मुफ्त ऑनलाइन टूल (100% लोकल)', g: (n) => [`ब्राउज़र में ${n} खोलें।`, 'डेटा दर्ज करें या लोकल फ़ाइल चुनें।', 'परिणाम कॉपी या डाउनलोड करें।'], q: (n) => `क्या ${n} मुफ्त और सुरक्षित है?`, a: 'हाँ, यह 100% मुफ्त और लोकल है।' },
  tl: { suf: 'Libreng Online Tool (100% Lokal)', g: (n) => [`Buksan ang ${n} sa iyong browser.`, 'Maglagay ng data o pumili ng lokal na file.', 'Kopyahin o i-download agad ang resulta.'], q: (n) => `Libre at pribado ba ang ${n}?`, a: 'Oo, 100% libre, walang ads, at tumatakbo nang lokal sa browser.' },
  ms: { suf: 'Alat Dalam Talian Percuma (100% Tempatan)', g: (n) => [`Buka ${n} terus di pelayar anda.`, 'Masukkan data atau pilih fail tempatan.', 'Salin atau muat turun hasil dengan selamat.'], q: (n) => `Adakah ${n} percuma dan selamat?`, a: 'Ya, 100% percuma, tanpa iklan dan berjalan sepenuhnya secara tempatan.' },
  es: { suf: 'Herramienta Online Gratis (100% Local)', g: (n) => [`Abre ${n} en tu navegador.`, 'Introduce datos o selecciona archivos locales.', 'Copia o descarga el resultado al instante.'], q: (n) => `¿Es ${n} gratis y privado?`, a: 'Sí, 100% gratis, sin anuncios y sin subir archivos.' },
  ja: { suf: '無料オンラインツール（完全ローカル）', g: (n) => [`ブラウザで${n}を開きます。`, 'データを入力またはローカルファイルを選択します。', '結果をコピーまたはダウンロードします。'], q: (n) => `${n}は無料で安全ですか？`, a: 'はい、完全無料・広告なしで端末内のみで処理されます。' },
  ko: { suf: '무료 온라인 도구 (100% 로컬)', g: (n) => [`브라우저에서 ${n}을(를) 여세요.`, '데이터를 입력하거나 로컬 파일을 선택하세요.', '결과를 즉시 복사하거나 다운로드하세요.'], q: (n) => `${n}은(는) 무료이고 안전한가요?`, a: '네, 광고 없는 100% 무료 로컬 도구입니다.' },
  pt: { suf: 'Ferramenta Online Grátis (100% Local)', g: (n) => [`Abra ${n} no navegador.`, 'Digite dados ou selecione arquivos locais.', 'Copie ou baixe o resultado.'], q: (n) => `${n} é gratuito e privado?`, a: 'Sim, 100% grátis, sem anúncios e local.' },
  id: { suf: 'Alat Online Gratis (100% Lokal)', g: (n) => [`Buka ${n} di browser.`, 'Masukkan data atau pilih file lokal.', 'Salin atau unduh hasilnya.'], q: (n) => `Apakah ${n} gratis dan aman?`, a: 'Ya, 100% gratis, tanpa iklan, dan lokal.' },
  ar: { suf: 'أداة مجانية عبر الإنترنت (محلي 100%)', g: (n) => [`افتح ${n} في المتصفح.`, 'أدخل البيانات أو اختر ملفاً محلياً.', 'انسخ أو حمّل النتيجة بأمان.'], q: (n) => `هل ${n} مجاني وآمن؟`, a: 'نعم، مجاني 100% ويعمل محلياً بالكامل.' },
  th: { suf: 'เครื่องมือออนไลน์ฟรี (100% ในเครื่อง)', g: (n) => [`เปิด ${n} ในเบราว์เซอร์ของคุณ`, 'ป้อนข้อมูลหรือเลือกไฟล์ในเครื่อง', 'คัดลอกหรือดาวน์โหลดผลลัพธ์ทันที'], q: (n) => `${n} ฟรีและปลอดภัยหรือไม่?`, a: 'ใช่ ฟรี 100% ไม่มีโฆษณา และประมวลผลในเบราว์เซอร์ทั้งหมด' },
  it: { suf: 'Strumento Online Gratuito (100% Locale)', g: (n) => [`Apri ${n} nel browser.`, 'Inserisci i dati o scegli file locali.', 'Copia o scarica il risultato.'], q: (n) => `${n} è gratuito e privato?`, a: 'Sì, 100% gratuito e locale nel browser.' },
  nl: { suf: 'Gratis Online Tool (100% Lokaal)', g: (n) => [`Open ${n} in je browser.`, 'Voer gegevens in of kies lokale bestanden.', 'Kopieer of download het resultaat.'], q: (n) => `Is ${n} gratis en privé?`, a: 'Ja, 100% gratis, advertentievrij en volledig lokaal.' },
  pl: { suf: 'Darmowe Narzędzie Online (100% Lokalnie)', g: (n) => [`Otwórz ${n} w przeglądarce.`, 'Wpisz dane lub wybierz plik lokalny.', 'Skopiuj lub pobierz wynik.'], q: (n) => `Czy ${n} jest darmowe i prywatne?`, a: 'Tak, 100% za darmo i całkowicie lokalnie w przeglądarce.' },
  tr: { suf: 'Ücretsiz Çevrimiçi Araç (%100 Yerel)', g: (n) => [`${n} aracını tarayıcınızda açın.`, 'Veri girin veya yerel dosya seçin.', 'Sonucu anında kopyalayın veya indirin.'], q: (n) => `${n} ücretsiz ve gizli mi?`, a: 'Evet, %100 ücretsiz, reklamsız ve tarayıcınızda yerel çalışır.' },
};

// [slug, category, accent, enName, enDesc, viName, viDesc, keywords]
const RAW = [
  // Pack 1: Text & Writing
  ['wc', 'daily', '#0284c7', 'Word & Character Counter', 'Count words, characters, sentences, reading time, and top keywords.', 'Đếm từ & ký tự', 'Đếm số từ, ký tự, câu, thời gian đọc và tần suất từ khóa.', 'word counter, character count, reading time, đếm từ'],
  ['case', 'daily', '#0ea5e9', 'Case Converter', 'Convert text to UPPER, lower, Title, camelCase, snake_case, and kebab-case.', 'Đổi kiểu chữ', 'Chuyển chữ HOA, thường, Title Case, camelCase, snake_case.', 'case converter, camelCase, snake_case, uppercase'],
  ['dedup', 'daily', '#2563eb', 'Line Sorter & Deduplicator', 'Sort lines A–Z, reverse, shuffle, or remove duplicate lines instantly.', 'Sắp xếp & lọc trùng dòng', 'Sắp xếp A-Z, đảo ngược và xóa dòng trùng lặp tức thì.', 'remove duplicate lines, sort text, deduplicate'],
  ['lorem', 'daily', '#6366f1', 'Lorem Ipsum Generator', 'Generate clean placeholder paragraphs for UI mockups and layouts.', 'Tạo văn bản mẫu Lorem', 'Tạo đoạn văn bản mẫu nhanh cho thiết kế giao diện.', 'lorem ipsum generator, dummy text, placeholder'],
  ['slug', 'dev', '#7c3aed', 'URL Slug Generator', 'Turn any title (with Vietnamese/accents) into a clean SEO URL slug.', 'Tạo URL Slug chuẩn SEO', 'Chuyển tiêu đề tiếng Việt/Unicode thành đường dẫn URL đẹp.', 'slug generator, seo url, transliterate'],
  ['find', 'daily', '#0891b2', 'Find & Replace Text', 'Bulk search and replace with optional Regex and case sensitivity.', 'Tìm & thay thế hàng loạt', 'Tìm và thay thế văn bản hàng loạt hỗ trợ Regex.', 'find and replace, bulk replace, regex replace'],
  ['clean', 'daily', '#0d9488', 'Whitespace & Line Cleaner', 'Trim spaces, collapse blank lines, and normalize line breaks.', 'Dọn khoảng trắng & xuống dòng', 'Xóa khoảng trắng thừa, dòng trống và chuẩn hóa ngắt dòng.', 'remove extra spaces, clean text, trim whitespace'],
  ['morse', 'daily', '#d97706', 'Morse Code Translator', 'Translate text ↔ Morse code with Web Audio beep playback.', 'Dịch mã Morse & phát âm', 'Chuyển đổi văn bản sang mã Morse kèm phát âm thanh bíp.', 'morse code translator, morse audio'],
  ['fancy', 'daily', '#db2777', 'Unicode Fancy Text', 'Create bold, italic, monospace, and circled Unicode text for social bios.', 'Chữ kiểu Unicode đẹp', 'Tạo chữ đậm, nghiêng, vòng tròn Unicode cho mạng xã hội.', 'fancy text generator, unicode bold, bio fonts'],
  ['read', 'daily', '#059669', 'Readability Score Analyzer', 'Check Flesch reading ease, grade level, and average sentence length.', 'Đánh giá độ dễ đọc', 'Tính điểm Flesch, cấp độ đọc và độ dài câu trung bình.', 'readability score, flesch kincaid, writing analyzer'],

  // Pack 2: Developer & Data
  ['ts', 'dev', '#2563eb', 'JSON → TypeScript Types', 'Infer TypeScript interfaces and types automatically from any JSON.', 'JSON sang TypeScript', 'Tự động sinh interface TypeScript từ dữ liệu JSON.', 'json to typescript, ts interface generator'],
  ['yaml', 'dev', '#0284c7', 'YAML ↔ JSON Converter', 'Convert cleanly between YAML configs and formatted JSON.', 'Chuyển YAML ↔ JSON', 'Chuyển đổi hai chiều giữa YAML và JSON chuẩn.', 'yaml to json, json to yaml, config converter'],
  ['xml', 'dev', '#7c3aed', 'XML Formatter & Minifier', 'Pretty-print, indent, or minify XML and SOAP payloads.', 'Định dạng & nén XML', 'Làm đẹp, thụt lề hoặc nén gọn dữ liệu XML/SOAP.', 'xml formatter, xml beautifier, minify xml'],
  ['html', 'dev', '#ea580c', 'HTML Entity Encoder', 'Escape and unescape HTML entities (&lt;, &amp;, quotes) safely.', 'Mã hóa HTML Entities', 'Escape và unescape ký tự đặc biệt HTML an toàn.', 'html entity encoder, html escape, unescape'],
  ['env', 'dev', '#0d9488', '.env ↔ JSON Converter', 'Convert dotenv key-value files to JSON and back locally.', 'Chuyển đổi .env ↔ JSON', 'Chuyển đổi tệp biến môi trường .env sang JSON và ngược lại.', 'env to json, dotenv converter, config'],
  ['chmod', 'dev', '#4f46e5', 'Linux Chmod Calculator', 'Interactive rwx permission matrix generating octal (755) and chmod commands.', 'Tính quyền Linux Chmod', 'Bảng chọn quyền rwx tạo mã bát phân 755 và lệnh chmod.', 'chmod calculator, linux permissions, 755, 644'],
  ['base', 'dev', '#0891b2', 'Number Base Converter', 'Convert Binary, Octal, Decimal, and Hexadecimal numbers instantly.', 'Chuyển đổi hệ cơ số', 'Đổi nhanh nhị phân (BIN), bát phân (OCT), thập phân (DEC), thập lục phân (HEX).', 'binary hex converter, base converter, dec to hex'],
  ['ascii', 'dev', '#6366f1', 'ASCII & Unicode Inspector', 'Inspect character code points, U+XXXX hex, and UTF-8 byte sequences.', 'Tra cứu mã ASCII & Unicode', 'Xem mã code point U+XXXX và chuỗi byte UTF-8 của từng ký tự.', 'ascii table, unicode inspector, utf8 bytes'],
  ['http', 'dev', '#059669', 'HTTP Status Code Reference', 'Searchable 1xx–5xx HTTP status codes with clear explanations.', 'Tra cứu mã trạng thái HTTP', 'Danh sách mã HTTP 1xx–5xx đầy đủ, tìm kiếm nhanh.', 'http status codes, 404, 502, 429, rest api'],
  ['git', 'dev', '#f97316', 'Git Command Builder', 'Interactive cheat sheet & command builder for rebase, stash, reset, and cherry-pick.', 'Tạo lệnh Git nhanh', 'Trình tạo lệnh Git trực quan cho rebase, stash, reset, cherry-pick.', 'git command builder, git cheat sheet, git rebase'],

  // Pack 3: Security & Crypto
  ['totp', 'dev', '#16a34a', '2FA TOTP Code Generator', 'Generate live 6-digit RFC 6238 authenticator codes locally via Web Crypto.', 'Tạo mã 2FA TOTP', 'Tạo mã xác thực 6 số RFC 6238 cục bộ ngay trên trình duyệt.', 'totp generator, 2fa authenticator, otp online'],
  ['aes', 'dev', '#dc2626', 'AES-256-GCM Text Encryptor', 'Encrypt and decrypt secret notes with PBKDF2 + AES-256-GCM locally.', 'Mã hóa AES-256-GCM', 'Mã hóa và giải mã văn bản bằng mật khẩu với AES-256-GCM.', 'aes encrypt, aes-gcm, text encryption, pbkdf2'],
  ['hmac', 'dev', '#b91c1c', 'HMAC Signature Generator', 'Compute HMAC-SHA256, SHA-512, and SHA-1 webhook signatures.', 'Tạo chữ ký HMAC', 'Tính chữ ký HMAC-SHA256, SHA-512 kiểm tra webhook API.', 'hmac generator, hmac sha256, webhook signature'],
  ['cert', 'dev', '#0369a1', 'SSL/TLS PEM Cert Inspector', 'Decode PEM blocks, compute SHA-256 fingerprints, and inspect fields locally.', 'Kiểm tra chứng chỉ SSL PEM', 'Giải mã tệp PEM, tính vân tay SHA-256 và xem thông tin chứng chỉ.', 'ssl certificate decoder, pem inspector, x509'],
  ['rsa', 'dev', '#7c3aed', 'RSA & ECDSA Keypair Generator', 'Generate RSA-2048 or ECDSA P-256 PEM keypairs directly in browser memory.', 'Tạo cặp khóa RSA / ECDSA', 'Sinh khóa công khai và khóa bí mật PEM bằng Web Crypto.', 'rsa key generator, ecdsa pem, web crypto keypair'],
  ['sri', 'dev', '#0d9488', 'SRI Subresource Hash Generator', 'Generate SHA-256/384/512 SRI integrity hashes and script tags.', 'Tạo mã băm SRI CDN', 'Tạo thuộc tính integrity SHA-384 cho thẻ script/link CDN.', 'sri hash generator, subresource integrity, sha384'],
  ['checksum', 'dev', '#2563eb', 'File Checksum Verifier', 'Verify local file SHA-256, SHA-512, and SHA-1 against an expected hash.', 'Kiểm tra Checksum tệp', 'Tính và đối chiếu mã băm SHA-256/512 tệp cục bộ.', 'file checksum, sha256 verifier, hash checker'],
  ['redact', 'dev', '#e11d48', 'Sensitive Text Redactor', 'Auto-mask emails, IPs, JWTs, API keys, and phone numbers before sharing logs.', 'Ẩn dữ liệu nhạy cảm', 'Tự động che email, IP, JWT, API key và số điện thoại trước khi chia sẻ.', 'pii redactor, mask api key, redact logs'],
  ['passcheck', 'dev', '#059669', 'Password Strength Analyzer', 'Offline entropy bits and GPU crack-time estimator for passwords.', 'Đo độ mạnh mật khẩu', 'Tính entropy và ước lượng thời gian dò mật khẩu hoàn toàn ngoại tuyến.', 'password strength checker, entropy calculator'],
  ['csp', 'dev', '#4f46e5', 'CSP Header Builder', 'Build strict Content-Security-Policy headers visually.', 'Tạo Header bảo mật CSP', 'Xây dựng chính sách Content-Security-Policy trực quan.', 'csp generator, content security policy header'],

  // Pack 4: Image & Design
  ['crop', 'media', '#0284c7', 'Image Crop & Aspect Ratio', 'Crop images to 1:1, 16:9, 9:16, or 4:3 and scale locally.', 'Cắt ảnh theo tỷ lệ', 'Cắt ảnh vuông 1:1, 16:9, 9:16, 4:3 trực tiếp trên trình duyệt.', 'image cropper, aspect ratio crop, resize image'],
  ['wm', 'media', '#0ea5e9', 'Image Watermark Studio', 'Stamp custom corner or tiled diagonal watermarks on photos.', 'Đóng dấu Watermark ảnh', 'Chèn chữ bản quyền chéo hoặc góc ảnh với độ mờ tùy chỉnh.', 'image watermark, add watermark online'],
  ['meme', 'media', '#f59e0b', 'Meme & Caption Maker', 'Add crisp top and bottom captions to any image and download PNG.', 'Tạo Meme & chú thích ảnh', 'Thêm chữ tiêu đề trên/dưới vào ảnh và tải PNG tức thì.', 'meme generator, caption image, banner maker'],
  ['blur', 'media', '#ef4444', 'Image Blur & Pixelate Brush', 'Paint pixelation over faces, emails, or license plates privately.', 'Che mờ vùng ảnh nhạy cảm', 'Vẽ làm mờ/pixel hóa khuôn mặt, biển số, thông tin riêng tư.', 'blur image, pixelate face, censor photo'],
  ['exif', 'media', '#10b981', 'EXIF Privacy Stripper', 'Detect EXIF/GPS tags and export a clean metadata-free JPEG.', 'Xóa dữ liệu EXIF & GPS ảnh', 'Phát hiện thẻ EXIF/GPS và xuất ảnh sạch bảo vệ quyền riêng tư.', 'remove exif, strip gps photo, exif cleaner'],
  ['ico', 'media', '#6366f1', 'Favicon & App Icon Pack', 'Export 16, 32, 48, 180, 192, and 512px PNG icons from one image.', 'Tạo bộ Favicon & App Icon', 'Xuất đủ kích thước icon 16–512px cho web và PWA.', 'favicon generator, app icon pack, pwa icons'],
  ['shadow', 'media', '#8b5cf6', 'CSS Shadow & Glass Studio', 'Design layered box-shadows and glassmorphism cards with live CSS.', 'Tạo CSS Shadow & Kính mờ', 'Thiết kế đổ bóng box-shadow và hiệu ứng glassmorphism trực quan.', 'css box shadow generator, glassmorphism css'],
  ['grid', 'media', '#0891b2', 'CSS Grid Layout Builder', 'Visual CSS Grid column, row, and gap builder with copyable CSS.', 'Tạo bố cục CSS Grid', 'Chỉnh số cột, hàng, khoảng cách và sao chép mã CSS Grid.', 'css grid generator, layout builder'],
  ['radius', 'media', '#ec4899', 'Border-Radius & Blob Maker', 'Craft 8-point organic border-radius shapes and copy CSS.', 'Tạo hình Blob CSS', 'Tạo đường cong border-radius 8 điểm mềm mại và chép mã CSS.', 'fancy border radius, css blob generator'],
  ['sprite', 'media', '#14b8a6', 'Image Collage & Sprite Joiner', 'Combine multiple images horizontally or vertically into one PNG.', 'Ghép nhiều ảnh thành 1', 'Nối nhiều ảnh theo chiều ngang hoặc dọc thành một tệp PNG.', 'combine images, sprite sheet maker, image joiner'],

  // Pack 5: Audio & Video
  ['rec', 'audio', '#dc2626', 'Screen & Webcam Recorder', 'Record screen or webcam directly to a local WebM video file.', 'Quay màn hình & Webcam', 'Ghi màn hình hoặc camera và tải tệp WebM cục bộ không giới hạn.', 'screen recorder online, webcam recorder, webm'],
  ['trim', 'audio', '#0284c7', 'Audio Trimmer & WAV Cutter', 'Slice start and end times of any audio file and export WAV.', 'Cắt nhạc & xuất WAV', 'Chọn điểm đầu/cuối cắt âm thanh và tải xuống tệp WAV.', 'audio trimmer, cut mp3, wav cutter'],
  ['bpm', 'audio', '#f59e0b', 'Tap Tempo BPM Counter', 'Tap to measure BPM and get 1/4, 1/8, and 1/16 note delay times in ms.', 'Đo nhịp BPM & Delay ms', 'Chạm theo nhịp để đo BPM và tính thời gian delay nốt nhạc.', 'tap tempo, bpm counter, delay ms calculator'],
  ['metro', 'audio', '#10b981', 'Precision Metronome', 'Web Audio metronome with 3/4, 4/4, and 6/8 accented beats.', 'Máy đếm nhịp Metronome', 'Máy gõ nhịp chính xác hỗ trợ nhịp 3/4, 4/4, 6/8.', 'online metronome, beat click, music practice'],
  ['tuner', 'audio', '#7c3aed', 'Chromatic Instrument Tuner', 'Live microphone pitch detector showing note name, Hz, and cents.', 'Máy lên dây đàn Tuner', 'Dò cao độ trực tiếp từ micro hiển thị nốt, tần số Hz và cents.', 'guitar tuner online, chromatic tuner, pitch detector'],
  ['pitch', 'audio', '#6366f1', 'Audio Speed & Pitch Player', 'Practice tracks at 0.5×–2.0× speed with optional pitch preservation.', 'Chỉnh tốc độ & cao độ nhạc', 'Nghe âm thanh tốc độ 0.5x–2.0x có giữ nguyên tông gốc.', 'audio speed changer, slow down music, pitch player'],
  ['db', 'audio', '#0891b2', 'dB & Acoustic Delay Calc', 'Convert decibels to amplitude/power ratios and distance to ms delay.', 'Tính dB & độ trễ âm thanh', 'Quy đổi decibel sang tỷ số điện áp/công suất và độ trễ khoảng cách.', 'db calculator, decibel ratio, acoustic delay'],
  ['piano', 'audio', '#0f172a', 'Virtual Web Audio Piano', 'Playable 1-octave synth keyboard right in your browser.', 'Đàn Piano ảo trên web', 'Chơi đàn piano tổng hợp ngay trên trình duyệt không cần cài đặt.', 'virtual piano, online synth keyboard'],
  ['vthumb', 'audio', '#ea580c', 'Video Frame Thumbnail Grabber', 'Scrub any local video and capture full-resolution PNG frames.', 'Chụp ảnh khung hình Video', 'Tua video cục bộ và lưu ảnh khung hình PNG độ phân giải gốc.', 'video thumbnail grabber, capture video frame'],
  ['gif', 'audio', '#db2777', 'Frame Flipbook & GIF Previewer', 'Load multiple images and preview frame-by-frame animation at custom FPS.', 'Xem hoạt ảnh từ nhiều ảnh', 'Ghép chuỗi ảnh thành hoạt ảnh xem trước theo tốc độ FPS.', 'image animation preview, frame flipbook, fps'],

  // Pack 6: Office & PDF
  ['img2pdf', 'media', '#dc2626', 'Images → PDF Builder', 'Combine JPG and PNG images into a clean multi-page PDF locally.', 'Ghép ảnh thành PDF', 'Gộp nhiều ảnh JPG/PNG thành tệp PDF nhiều trang ngay trên máy.', 'image to pdf, jpg to pdf, png to pdf'],
  ['pdf2img', 'media', '#ea580c', 'PDF Page Inspector & Extractor', 'Inspect PDF page dimensions and extract any single page to a new PDF.', 'Trích xuất trang PDF', 'Xem kích thước từng trang và tách riêng trang PDF bất kỳ.', 'extract pdf page, split pdf page, pdf inspector'],
  ['pdfsign', 'media', '#2563eb', 'PDF Signature Stamper', 'Draw your signature on a pad and stamp it onto your PDF locally.', 'Ký tên lên tệp PDF', 'Vẽ chữ ký tay và đóng dấu trực tiếp vào tệp PDF an toàn.', 'sign pdf online, draw signature pdf'],
  ['pdfwm', 'media', '#7c3aed', 'PDF Watermark & Page Numbers', 'Add diagonal text watermarks and automatic page numbers to PDFs.', 'Đóng dấu & đánh số trang PDF', 'Thêm chữ mờ chéo và tự động đánh số trang cho tệp PDF.', 'pdf watermark, add page numbers pdf'],
  ['pdfmeta', 'media', '#059669', 'PDF Metadata Scrubber', 'Inspect and wipe hidden Title, Author, and Producer fields from PDFs.', 'Xóa siêu dữ liệu PDF', 'Kiểm tra và xóa sạch thông tin tác giả, phần mềm ẩn trong PDF.', 'pdf metadata remover, scrub pdf'],
  ['invoice', 'daily', '#0284c7', 'Invoice Builder & Print PDF', 'Create clean multi-currency invoices with tax and instant Print-to-PDF.', 'Tạo hóa đơn & xuất PDF', 'Lập hóa đơn chuyên nghiệp tính thuế tự động và in ra PDF.', 'free invoice generator, invoice pdf'],
  ['cv', 'daily', '#4f46e5', 'ATS Resume / CV Builder', 'Draft a clean single-column ATS-friendly resume and save to PDF.', 'Tạo CV chuẩn ATS', 'Soạn hồ sơ xin việc gọn gàng chuẩn ATS và xuất PDF tức thì.', 'ats resume builder, free cv maker'],
  ['mdtable', 'dev', '#0d9488', 'Markdown Table Editor', 'Edit table cells visually and copy clean GitHub Markdown tables.', 'Tạo bảng Markdown', 'Chỉnh sửa bảng trực quan và sao chép cú pháp Markdown.', 'markdown table generator, md table editor'],
  ['diffcsv', 'dev', '#d97706', 'CSV Diff Comparator', 'Compare two CSV datasets by key column to spot added, changed, and removed rows.', 'So sánh 2 tệp CSV', 'Đối chiếu hai bảng CSV tìm dòng thêm mới, sửa đổi hoặc bị xóa.', 'csv diff, compare csv files'],
  ['zip', 'media', '#0891b2', 'Local ZIP Archiver', 'Bundle multiple local files into a downloadable .zip archive in-browser.', 'Nén tệp ZIP cục bộ', 'Gộp nhiều tệp thành một gói .zip tải xuống ngay trên trình duyệt.', 'zip creator online, archive files browser'],

  // Pack 7: Math & Engineering
  ['sci', 'daily', '#2563eb', 'Scientific Calculator & Tape', 'Evaluate trig, powers, roots, and constants with a saveable history tape.', 'Máy tính khoa học', 'Tính lượng giác, lũy thừa, căn bậc hai kèm lịch sử phép tính.', 'scientific calculator, math evaluator'],
  ['matrix', 'daily', '#7c3aed', '3×3 Matrix Calculator', 'Compute determinant, trace, and transpose of 3×3 matrices live.', 'Tính ma trận 3×3', 'Tính định thức (det), vết (trace) và ma trận chuyển vị tức thì.', 'matrix calculator, determinant, transpose'],
  ['stats', 'daily', '#0284c7', 'Statistics Summary Calculator', 'Compute mean, median, standard deviation, min, and max from numbers.', 'Tính thống kê cơ bản', 'Tính trung bình, trung vị, độ lệch chuẩn, min và max.', 'statistics calculator, mean median std dev'],
  ['pct', 'daily', '#059669', 'Percentage & Ratio Solver', 'Calculate % change, X% of Y, and simplified integer ratios.', 'Tính phần trăm & tỷ lệ', 'Tính phần trăm tăng/giảm, tỷ lệ phần trăm và rút gọn tỷ số.', 'percentage calculator, aspect ratio simplifier'],
  ['graph', 'daily', '#0ea5e9', '2D Function Graph Plotter', 'Plot y = f(x) mathematical functions on Canvas and export PNG.', 'Vẽ đồ thị hàm số 2D', 'Vẽ đồ thị hàm y = f(x) trực tiếp và tải ảnh PNG.', 'function grapher, plot y=f(x), math graph'],
  ['ohm', 'dev', '#d97706', 'Ohm’s Law & Resistor Decoder', 'Solve V/I/R/P circuits and decode 4-band resistor color codes.', 'Định luật Ohm & vòng màu điện trở', 'Tính dòng điện, công suất và đọc giá trị điện trở 4 vòng màu.', 'ohms law calculator, resistor color code'],
  ['raid', 'dev', '#4f46e5', 'RAID Storage Calculator', 'Compare usable TB/TiB capacity and fault tolerance for RAID 0/1/5/6/10.', 'Tính dung lượng ổ cứng RAID', 'So sánh dung lượng thực và khả năng chịu lỗi RAID 0/1/5/6/10.', 'raid calculator, raid 5 usable space, nas storage'],
  ['bitrate', 'audio', '#0891b2', 'Video Bitrate & Storage Calc', 'Estimate total GB and GB/hour from Mbps bitrate and duration.', 'Tính dung lượng Video theo Bitrate', 'Ước lượng dung lượng GB lưu trữ từ bitrate Mbps và thời lượng.', 'video bitrate calculator, recording storage'],
  ['prime', 'daily', '#6366f1', 'Prime Factors & GCD/LCM', 'Test primality, factorize integers, and compute GCD & LCM.', 'Phân tích thừa số nguyên tố', 'Kiểm tra số nguyên tố, phân tích thừa số và tìm ƯCLN/BCNN.', 'prime factorization, gcd lcm calculator'],
  ['roman', 'daily', '#b45309', 'Roman Numerals & Words', 'Convert numbers into Roman numerals and English spelled-out words.', 'Số La Mã & đọc số tiếng Anh', 'Chuyển đổi số sang chữ số La Mã và cách đọc tiếng Anh.', 'roman numeral converter, number to words'],

  // Pack 8: Finance & Business
  ['compound', 'daily', '#16a34a', 'Compound Interest Calculator', 'Project investment growth with monthly contributions and visual bars.', 'Tính lãi kép đầu tư', 'Mô phỏng tăng trưởng lãi kép với tiền gửi định kỳ hàng tháng.', 'compound interest calculator, investment growth'],
  ['loan', 'daily', '#0284c7', 'Loan & Mortgage Calculator', 'Calculate monthly payments, total interest, and total cost.', 'Tính trả góp & vay mua nhà', 'Tính tiền trả hàng tháng và tổng tiền lãi khoản vay.', 'loan calculator, mortgage payment'],
  ['margin', 'daily', '#059669', 'Profit Margin & Markup Calc', 'Compute gross profit, margin %, and markup % side by side.', 'Tính biên lợi nhuận & Markup', 'Tính lợi nhuận gộp, tỷ suất lợi nhuận và phần trăm đội giá.', 'profit margin calculator, markup vs margin'],
  ['rate', 'daily', '#4f46e5', 'Freelance Hourly Rate Calc', 'Derive your minimum hourly and day rate from income goals and taxes.', 'Tính giá giờ Freelancer', 'Tính mức giá giờ và giá ngày tối thiểu sau thuế và chi phí.', 'freelance rate calculator, hourly rate'],
  ['split', 'daily', '#0d9488', 'Group Bill Splitter', 'Split shared trip or dinner expenses and see who owes whom.', 'Chia tiền nhóm du lịch/ăn uống', 'Tính phần chia đều và số tiền mỗi người cần trả hoặc nhận lại.', 'bill splitter, split expenses group'],
  ['roi', 'daily', '#10b981', 'ROI & CAGR Calculator', 'Measure total return on investment and annualized compound growth rate.', 'Tính ROI & tăng trưởng CAGR', 'Đo lường tỷ suất hoàn vốn ROI và tốc độ tăng trưởng kép hàng năm.', 'roi calculator, cagr calculator'],
  ['salary', 'daily', '#2563eb', 'Salary & Hourly Converter', 'Convert hourly wages to daily, weekly, monthly, and annual pay.', 'Quy đổi lương giờ / tháng / năm', 'Quy đổi nhanh mức lương theo giờ sang ngày, tuần, tháng và năm.', 'salary converter, hourly to annual'],
  ['vat', 'daily', '#d97706', 'VAT / Sales Tax Calculator', 'Add tax or reverse-calculate net price from a tax-inclusive total.', 'Tính thuế VAT xuôi & ngược', 'Cộng thêm thuế VAT hoặc tách giá gốc trước thuế tức thì.', 'vat calculator, reverse tax calculator'],
  ['discount', 'daily', '#db2777', 'Stacked Discount Calculator', 'Compute final price and effective % off for stacked coupons.', 'Tính giảm giá chồng mã', 'Tính giá cuối cùng và mức giảm thực tế khi áp nhiều mã khuyến mãi.', 'discount calculator, stacked percentage off'],
  ['sub', 'daily', '#ef4444', 'Subscription Burn Tracker', 'Track recurring monthly SaaS/streaming costs saved privately in browser.', 'Theo dõi chi phí gói đăng ký', 'Thống kê tổng tiền thuê bao hàng tháng/năm lưu cục bộ trên máy.', 'subscription tracker, monthly burn calculator'],

  // Pack 9: Web, SEO & Network
  ['meta', 'network', '#2563eb', 'SEO Meta & OG Tag Builder', 'Preview Google snippets and generate Open Graph & Twitter meta tags.', 'Tạo thẻ Meta SEO & Open Graph', 'Xem trước hiển thị Google và tạo bộ thẻ Meta/OG chuẩn SEO.', 'meta tag generator, open graph preview, seo'],
  ['robots', 'network', '#0284c7', 'robots.txt & Sitemap Builder', 'Generate clean robots.txt rules and XML sitemaps in seconds.', 'Tạo robots.txt & Sitemap XML', 'Sinh tệp robots.txt và sitemap.xml nhanh cho website.', 'robots.txt generator, xml sitemap builder'],
  ['utm', 'network', '#0ea5e9', 'UTM Campaign Link Builder', 'Build clean trackable URLs with utm_source, medium, campaign, and content.', 'Tạo liên kết chiến dịch UTM', 'Gắn tham số UTM theo dõi hiệu quả quảng cáo và email.', 'utm builder, campaign url generator'],
  ['ua', 'network', '#6366f1', 'User-Agent & Viewport Inspector', 'Parse User-Agent strings into browser, OS, form factor, and screen size.', 'Phân tích User-Agent trình duyệt', 'Đọc thông tin trình duyệt, hệ điều hành và kích thước màn hình.', 'user agent parser, what is my user agent'],
  ['mime', 'network', '#0d9488', 'MIME Type & Extension Lookup', 'Search file extensions and copy exact HTTP Content-Type MIME strings.', 'Tra cứu MIME Type tệp', 'Tìm nhanh đuôi tệp và sao chép chuỗi Content-Type chuẩn.', 'mime type lookup, content-type reference'],
  ['port', 'network', '#4f46e5', 'TCP/UDP Port Reference', 'Searchable table of common network, database, and DevOps ports.', 'Tra cứu cổng mạng TCP/UDP', 'Bảng tra cứu nhanh cổng mạng phổ biến (SSH, HTTP, SQL, SIP...).', 'tcp port list, common ports reference'],
  ['mac', 'network', '#0891b2', 'MAC Address Formatter & Gen', 'Format MAC addresses (colon, hyphen, Cisco dot) or generate random ones.', 'Định dạng & tạo địa chỉ MAC', 'Chuyển đổi định dạng MAC Linux/Windows/Cisco hoặc tạo MAC ngẫu nhiên.', 'mac address generator, mac formatter'],
  ['dns', 'network', '#059669', 'DNS-over-HTTPS Lookup', 'Query live A, AAAA, CNAME, MX, TXT, and NS records via Cloudflare DoH.', 'Tra cứu bản ghi DNS trực tuyến', 'Truy vấn bản ghi A, AAAA, MX, TXT, NS qua Cloudflare DoH.', 'dns lookup online, mx lookup, txt record'],
  ['ipv6', 'network', '#7c3aed', 'IPv6 Compressor & Expander', 'Expand, compress, and inspect /64 subnet prefixes for IPv6 addresses.', 'Nén & mở rộng địa chỉ IPv6', 'Rút gọn, mở rộng đầy đủ và xem tiền tố /64 của địa chỉ IPv6.', 'ipv6 expander, ipv6 compressor, ipv6 subnet'],
  ['curl2code', 'network', '#ea580c', 'cURL → Fetch & Python Converter', 'Convert cURL commands into ready-to-run JavaScript fetch and Python requests.', 'Đổi lệnh cURL sang JS & Python', 'Chuyển lệnh cURL thành mã JavaScript fetch() và Python requests.', 'curl to fetch, curl to python requests'],

  // Pack 10: Productivity & Everyday
  ['pomo', 'daily', '#dc2626', 'Pomodoro Focus Timer', 'Classic 25/5 focus timer with Web Audio completion chime.', 'Đồng hồ tập trung Pomodoro', 'Hẹn giờ làm việc 25 phút / nghỉ 5 phút kèm chuông báo nhẹ.', 'pomodoro timer, focus timer online'],
  ['timer', 'daily', '#0284c7', 'Stopwatch & Lap Timer', 'Millisecond precision stopwatch with unlimited lap recording.', 'Đồng hồ bấm giờ & ghi vòng', 'Bấm giờ chính xác đến phần trăm giây kèm lưu lịch sử vòng.', 'online stopwatch, lap timer'],
  ['todo', 'daily', '#2563eb', 'Local Mini Kanban Board', 'Organize To Do, Doing, and Done tasks saved privately in localStorage.', 'Bảng công việc Kanban cục bộ', 'Quản lý việc cần làm 3 cột lưu trực tiếp trên trình duyệt.', 'kanban board local, simple todo app'],
  ['note', 'daily', '#0d9488', 'Auto-Save Markdown Scratchpad', 'Instant distraction-free scratchpad with localStorage auto-save and .md export.', 'Ghi chú nhanh tự động lưu', 'Sổ nháp Markdown tự lưu cục bộ và xuất tệp .md một chạm.', 'online scratchpad, local notepad, markdown note'],
  ['habit', 'daily', '#16a34a', '28-Day Habit Streak Grid', 'Click-to-check 28-day habit tracker stored locally on your device.', 'Lưới theo dõi thói quen 28 ngày', 'Đánh dấu hoàn thành thói quen mỗi ngày và xem tỷ lệ duy trì.', 'habit tracker local, 28 day streak'],
  ['wheel', 'daily', '#f59e0b', 'Random Decision Spinner Wheel', 'Add options and spin a colorful Canvas wheel to pick a winner.', 'Vòng quay chọn ngẫu nhiên', 'Nhập danh sách lựa chọn và quay vòng chọn người thắng.', 'decision wheel, random spinner, picker wheel'],
  ['dice', 'daily', '#7c3aed', 'Crypto-Fair Dice & Coin Roller', 'Roll d4–d100 dice or flip a coin powered by Web Crypto randomness.', 'Tung xúc xắc & đồng xu ngẫu nhiên', 'Gieo xúc xắc d4–d100 và tung đồng xu công bằng bằng Web Crypto.', 'dice roller, d20 online, coin flip'],
  ['type', 'daily', '#0ea5e9', 'Typing Speed Test (WPM)', 'Measure live words-per-minute speed and typing accuracy offline.', 'Kiểm tra tốc độ gõ phím (WPM)', 'Đo tốc độ gõ chữ mỗi phút (WPM) và độ chính xác tức thì.', 'typing speed test, wpm test online'],
  ['bmi', 'daily', '#10b981', 'BMI, BMR & Water Intake Calc', 'Calculate Body Mass Index, daily calories (Mifflin-St Jeor), and water goal.', 'Tính BMI, Calo BMR & lượng nước', 'Tính chỉ số BMI, năng lượng tiêu thụ BMR và lượng nước cần uống.', 'bmi calculator, bmr calories, daily water'],
  ['age', 'daily', '#ec4899', 'Exact Age & Birthday Countdown', 'Find your exact age, total days lived, and days until your next birthday.', 'Tính tuổi chính xác & đếm ngày sinh nhật', 'Tính số tuổi, tổng số ngày đã sống và đếm ngược sinh nhật tiếp theo.', 'age calculator, birthday countdown, days lived'],
];

function buildTool([slug, category, accent, enName, enDesc, viName, viDesc, keywords]) {
  const i18n = {};
  for (const [code, w] of Object.entries(W21)) {
    const name = code === 'vi' ? viName : enName;
    const shortDesc = code === 'vi' ? viDesc : enDesc;
    i18n[code] = {
      name,
      shortDesc,
      seoTitle: `${name} — ${w.suf}`,
      seoDesc: `${shortDesc} ${w.a}`,
      keywords,
      guide: w.g(name),
      faqs: [{ q: w.q(name), a: w.a }],
    };
  }
  return { slug, category, accent, status: 'live', i18n };
}

export const TOOLS_100 = RAW.map(buildTool);
