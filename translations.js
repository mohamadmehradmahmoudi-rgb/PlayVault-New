/* PlayVault internal i18n — no third-party translation widget or external translation requests. */
(function(){
'use strict';
const rows = {
"فارسی":["Persian","Persa","Persan","Persisch","波斯语"],
"زبان":["Language","Idioma","Langue","Sprache","语言"],
"حالت آفلاین":["Offline mode","Modo sin conexión","Mode hors ligne","Offline-Modus","离线模式"],
"دنیای کشف بازی":["Discover games","Descubrir juegos","Découvrir des jeux","Spiele entdecken","发现游戏"],
"لاگین":["Login","Iniciar sesión","Connexion","Anmelden","登录"],
"کتابخانه":["Library","Biblioteca","Bibliothèque","Bibliothek","游戏库"],
"حساب من":["My account","Mi cuenta","Mon compte","Mein Konto","我的账户"],
"اعلان‌ها":["Notifications","Notificaciones","Notifications","Benachrichtigungen","通知"],
"انجمن":["Community","Comunidad","Communauté","Community","社区"],
"بازخورد و پیشنهادات":["Feedback & suggestions","Comentarios y sugerencias","Avis et suggestions","Feedback & Vorschläge","反馈与建议"],
"بات تحلیل متن":["Text analysis bot","Bot de análisis de texto","Bot d’analyse de texte","Textanalyse-Bot","文本分析机器人"],
"پیام خصوصی":["Direct messages","Mensajes directos","Messages privés","Direktnachrichten","私信"],
"مدیریت":["Admin","Administración","Administration","Verwaltung","管理"],
"درباره":["About","Acerca de","À propos","Über","关于"],
"امکانات جدید":["What's new","Novedades","Nouveautés","Neuigkeiten","新功能"],
"مشاهده همه":["View all","Ver todo","Tout afficher","Alle anzeigen","查看全部"],
"بازی بعدی‌ات را":["Find your next","Encuentra tu próximo","Trouve ton prochain","Finde dein nächstes","寻找你的下一款"],
"پیدا کن.":["game.","juego.","jeu.","Spiel.","游戏。"],
"کشف، بررسی و دنبال‌کردن بازی‌ها در یک کتابخانه.":["Discover, review, and follow games in one library.","Descubre, reseña y sigue juegos en una sola biblioteca.","Découvre, évalue et suis des jeux dans une seule bibliothèque.","Entdecke, bewerte und verfolge Spiele in einer Bibliothek.","在一个游戏库中发现、评价和关注游戏。"],
"کشف بازی‌ها":["Explore games","Explorar juegos","Explorer les jeux","Spiele entdecken","探索游戏"],
"ورود / ثبت‌نام":["Log in / Sign up","Iniciar sesión / Registrarse","Connexion / Inscription","Anmelden / Registrieren","登录 / 注册"],
"بازی در نمونه":["Try a game","Probar un juego","Essayer un jeu","Spiel ausprobieren","试玩游戏"],
"نظر و امتیاز":["Reviews & ratings","Reseñas y valoraciones","Avis et notes","Bewertungen","评价与评分"],
"به دنیای بازی‌ها":["Welcome to the world of games","Bienvenido al mundo de los juegos","Bienvenue dans le monde des jeux","Willkommen in der Welt der Spiele","欢迎来到游戏世界"],
"خوش آمدی.":["Welcome.","Te damos la bienvenida.","Bienvenue.","Willkommen.","欢迎。"],
"حساب آنلاین PlayVault با ایمیل و رمز عبور مدیریت می‌شود.":["Your PlayVault account is managed with your email and password.","Tu cuenta de PlayVault se gestiona con tu correo y contraseña.","Votre compte PlayVault est géré avec votre e-mail et votre mot de passe.","Dein PlayVault-Konto wird mit E-Mail und Passwort verwaltet.","PlayVault 账户使用邮箱和密码管理。"],
"ورود یا ساخت حساب":["Log in or create an account","Inicia sesión o crea una cuenta","Connectez-vous ou créez un compte","Anmelden oder Konto erstellen","登录或创建账户"],
"اگر تازه واردی، نام نمایشی را هم وارد کن و ثبت‌نام را بزن.":["New here? Enter a display name and select Sign up.","¿Eres nuevo? Introduce un nombre visible y pulsa Registrarse.","Nouveau ici ? Saisissez un nom affiché puis choisissez S’inscrire.","Neu hier? Gib einen Anzeigenamen ein und wähle Registrieren.","首次使用？输入显示名称并点击注册。"],
"وب‌سایت":["Website","Sitio web","Site web","Website","网站"],
"ایمیل":["Email","Correo electrónico","E-mail","E-Mail","电子邮件"],
"نام نمایشی":["Display name","Nombre visible","Nom affiché","Anzeigename","显示名称"],
"(برای ثبت‌نام)":["(for sign-up)","(para registrarte)","(pour l’inscription)","(für die Registrierung)","（用于注册）"],
"رمز عبور":["Password","Contraseña","Mot de passe","Passwort","密码"],
"ورود به حساب":["Log in","Iniciar sesión","Se connecter","Anmelden","登录"],
"ساخت حساب جدید":["Create new account","Crear una cuenta","Créer un compte","Neues Konto erstellen","创建新账户"],
"فراموشی رمز عبور؟ ارسال لینک بازیابی":["Forgot password? Send recovery link","¿Olvidaste tu contraseña? Enviar enlace","Mot de passe oublié ? Envoyer un lien","Passwort vergessen? Wiederherstellungslink senden","忘记密码？发送重置链接"],
"تنظیم رمز جدید":["Set a new password","Establecer nueva contraseña","Définir un nouveau mot de passe","Neues Passwort festlegen","设置新密码"],
"رمز جدید":["New password","Nueva contraseña","Nouveau mot de passe","Neues Passwort","新密码"],
"ذخیره رمز جدید":["Save new password","Guardar nueva contraseña","Enregistrer le nouveau mot de passe","Neues Passwort speichern","保存新密码"],
"کتابخانه بازی‌ها":["Game library","Biblioteca de juegos","Bibliothèque de jeux","Spielebibliothek","游戏库"],
"جست‌وجو و فیلتر بازی‌های منتشرشده در کتابخانه PlayVault":["Search and filter games in the PlayVault library","Busca y filtra juegos publicados en PlayVault","Rechercher et filtrer les jeux de la bibliothèque PlayVault","Spiele in der PlayVault-Bibliothek suchen und filtern","搜索并筛选 PlayVault 游戏库中的游戏"],
"همه ژانرها":["All genres","Todos los géneros","Tous les genres","Alle Genres","所有类型"],
"همه پلتفرم‌ها":["All platforms","Todas las plataformas","Toutes les plateformes","Alle Plattformen","所有平台"],
"فقط دستگاه من":["My device only","Solo mi dispositivo","Mon appareil uniquement","Nur mein Gerät","仅我的设备"],
"نام":["Name","Nombre","Nom","Name","名称"],
"امتیاز کاربران":["User rating","Valoración de usuarios","Note des utilisateurs","Nutzerbewertung","用户评分"],
"ژانر":["Genre","Género","Genre","Genre","类型"],
"کتابخانه سروری PlayVault":["PlayVault server library","Biblioteca del servidor PlayVault","Bibliothèque serveur PlayVault","PlayVault-Serverbibliothek","PlayVault 服务器游戏库"],
"در حال دریافت فهرست از سرور…":["Loading list from server…","Cargando lista del servidor…","Chargement de la liste du serveur…","Liste wird vom Server geladen…","正在从服务器获取列表…"],
"علاقه‌مندی‌ها":["Favorites","Favoritos","Favoris","Favoriten","收藏"],
"❤️ علاقه‌مندی‌های من":["❤️ My favorites","❤️ Mis favoritos","❤️ Mes favoris","❤️ Meine Favoriten","❤️ 我的收藏"],
"دانلودهای من":["My downloads","Mis descargas","Mes téléchargements","Meine Downloads","我的下载"],
"⬇️ دانلودهای من":["⬇️ My downloads","⬇️ Mis descargas","⬇️ Mes téléchargements","⬇️ Meine Downloads","⬇️ 我的下载"],
"برای دیدن تنظیمات وارد حساب شو.":["Log in to view settings.","Inicia sesión para ver la configuración.","Connectez-vous pour voir les paramètres.","Melde dich an, um die Einstellungen zu sehen.","登录后查看设置。"],
"تازه‌سازی":["Refresh","Actualizar","Actualiser","Aktualisieren","刷新"],
"ارسال":["Send","Enviar","Envoyer","Senden","发送"],
"جست‌وجو":["Search","Buscar","Rechercher","Suchen","搜索"],
"مسدودسازی":["Block","Bloquear","Bloquer","Blockieren","屏蔽"],
"یک گفتگو انتخاب کن":["Select a conversation","Selecciona una conversación","Sélectionnez une conversation","Wähle einen Chat aus","选择一个对话"],
"← بازگشت به PlayVault":["← Back to PlayVault","← Volver a PlayVault","← Retour à PlayVault","← Zurück zu PlayVault","← 返回 PlayVault"],
"درباره PlayVault":["About PlayVault","Acerca de PlayVault","À propos de PlayVault","Über PlayVault","关于 PlayVault"],
"🔔 مرکز اعلان‌ها":["🔔 Notification center","🔔 Centro de notificaciones","🔔 Centre de notifications","🔔 Benachrichtigungscenter","🔔 通知中心"],
"خواندن همه":["Mark all as read","Marcar todo como leído","Tout marquer comme lu","Alle als gelesen markieren","全部标为已读"],
"حساب و تنظیمات":["Account & settings","Cuenta y configuración","Compte et paramètres","Konto & Einstellungen","账户与设置"],
"دسترسی سریع":["Quick access","Acceso rápido","Accès rapide","Schnellzugriff","快速访问"],
"🔐 امنیت حساب":["🔐 Account security","🔐 Seguridad de la cuenta","🔐 Sécurité du compte","🔐 Kontosicherheit","🔐 账户安全"],
"ورود و ثبت‌نام فقط از طریق Supabase Auth انجام می‌شود.":["Login and registration are handled through Supabase Auth only.","El inicio de sesión y el registro se gestionan únicamente mediante Supabase Auth.","La connexion et l’inscription passent uniquement par Supabase Auth.","Anmeldung und Registrierung erfolgen ausschließlich über Supabase Auth.","登录和注册仅通过 Supabase Auth 处理。"],
"رمز عبور در localStorage ذخیره نمی‌شود.":["Passwords are not stored in localStorage.","Las contraseñas no se guardan en localStorage.","Les mots de passe ne sont pas stockés dans localStorage.","Passwörter werden nicht in localStorage gespeichert.","密码不会存储在 localStorage 中。"],
"اطلاعات نمایشی و تنظیمات محلی از اعتبارنامه‌های ورود جدا هستند.":["Display information and local settings are separate from login credentials.","Los datos visibles y la configuración local están separados de las credenciales.","Les informations affichées et les paramètres locaux sont séparés des identifiants.","Anzeigedaten und lokale Einstellungen sind von den Anmeldedaten getrennt.","显示信息和本地设置与登录凭据分开保存。"],
"سطح دسترسی مدیر باید از دیتابیس تأیید شود.":["Admin privileges must be verified by the database.","Los permisos de administrador deben verificarse en la base de datos.","Les droits administrateur doivent être vérifiés par la base de données.","Administratorrechte müssen von der Datenbank bestätigt werden.","管理员权限必须由数据库验证。"],
"پشتیبان اطلاعات":["Data backup","Copia de seguridad","Sauvegarde des données","Datensicherung","数据备份"],
"دانلود پشتیبان":["Download backup","Descargar copia","Télécharger la sauvegarde","Backup herunterladen","下载备份"],
"بازیابی پشتیبان":["Restore backup","Restaurar copia","Restaurer la sauvegarde","Backup wiederherstellen","恢复备份"],
"📱 سازگاری":["📱 Compatibility","📱 Compatibilidad","📱 Compatibilité","📱 Kompatibilität","📱 兼容性"],
"دستگاه شما":["Your device","Tu dispositivo","Votre appareil","Dein Gerät","你的设备"],
"✉️ راه ارتباطی":["✉️ Contact","✉️ Contacto","✉️ Contact","✉️ Kontakt","✉️ 联系方式"],
"برای ارتباط عمومی و پشتیبانی PlayVault از راه‌های زیر استفاده کنید:":["For general questions and PlayVault support, use the following channels:","Para consultas generales y soporte de PlayVault, utiliza estos canales:","Pour les questions générales et l’assistance PlayVault, utilisez les moyens suivants :","Für allgemeine Fragen und PlayVault-Support nutze diese Kontaktwege:","如需一般咨询或 PlayVault 支持，请使用以下方式："],
"ایمیل پشتیبانی:":["Support email:","Correo de soporte:","E-mail d’assistance :","Support-E-Mail:","支持邮箱："],
"کانال رسمی تلگرام:":["Official Telegram channel:","Canal oficial de Telegram:","Chaîne Telegram officielle :","Offizieller Telegram-Kanal:","官方 Telegram 频道："]
,"دستیار هوشمند مستقل":["Standalone AI assistant","Asistente de IA independiente","Assistant IA autonome","Eigenständiger KI-Assistent","独立 AI 助手"]
,"دستیار هوشمند":["AI assistant","Asistente de IA","Assistant IA","KI-Assistent","智能助手"]
,"باز کردن ابزارهای دستیار":["Open assistant tools","Abrir herramientas del asistente","Ouvrir les outils de l’assistant","Assistentenwerkzeuge öffnen","打开助手工具"]
,"گفت‌وگوی جدید":["New chat","Nuevo chat","Nouvelle discussion","Neuer Chat","新对话"]
,"تاریخچه":["History","Historial","Historique","Verlauf","历史记录"]
,"حافظه":["Memory","Memoria","Mémoire","Speicher","记忆"]
,"فایل":["File","Archivo","Fichier","Datei","文件"]
,"تصویر":["Image","Imagen","Image","Bild","图片"]
,"گفتار":["Voice input","Entrada de voz","Entrée vocale","Spracheingabe","语音输入"]
,"بلندخوانی: خاموش":["Read aloud: off","Leer en voz alta: desactivado","Lecture à voix haute : désactivée","Vorlesen: aus","朗读：关闭"]
,"ایندکس دانش":["Index knowledge","Indexar conocimiento","Indexer les connaissances","Wissen indizieren","知识索引"]
,"حالت پاسخ":["Response mode","Modo de respuesta","Mode de réponse","Antwortmodus","回复模式"]
,"خودکار":["Auto","Automático","Automatique","Automatisch","自动"]
,"سریع":["Fast","Rápido","Rapide","Schnell","快速"]
,"قدرتمند":["Powerful","Potente","Puissant","Leistungsstark","强力"]
,"جست‌وجوی اینترنت: خاموش":["Web search: off","Búsqueda web: desactivada","Recherche web : désactivée","Websuche: aus","网页搜索：关闭"]
,"گفت‌وگوهای قبلی":["Previous chats","Chats anteriores","Discussions précédentes","Vorherige Chats","以前的对话"]
,"در حال بارگذاری…":["Loading…","Cargando…","Chargement…","Wird geladen…","正在加载…"]
,"حافظه برای این حساب فعال باشد":["Enable memory for this account","Activar memoria para esta cuenta","Activer la mémoire pour ce compte","Speicher für dieses Konto aktivieren","为此账户启用记忆"]
,"ذخیره حافظه":["Save memory","Guardar memoria","Enregistrer la mémoire","Speicher speichern","保存记忆"]
,"جست‌وجوی گفتگوها…":["Search chats…","Buscar chats…","Rechercher des discussions…","Chats durchsuchen…","搜索对话…"]
,"ابزارهای دستیار":["Assistant tools","Herramientas del asistente","Outils de l’assistant","Assistentenwerkzeuge","助手工具"]
,"در حال اتصال به سرویس اصلی OpenAI…":["Connecting to the primary OpenAI service…","Conectando con el servicio principal de OpenAI…","Connexion au service principal OpenAI…","Verbindung zum OpenAI-Hauptdienst…","正在连接 OpenAI 主服务…"]
,"در حال پردازش پیام…":["Processing message…","Procesando mensaje…","Traitement du message…","Nachricht wird verarbeitet…","正在处理消息…"]
,"در حال بررسی دانش داخلی…":["Checking internal knowledge…","Consultando el conocimiento interno…","Vérification des connaissances internes…","Internes Wissen wird geprüft…","正在检查内部知识…"]
,"در حال آماده‌سازی پاسخ…":["Preparing a response…","Preparando una respuesta…","Préparation d’une réponse…","Antwort wird vorbereitet…","正在准备回复…"]
,"آماده گفت‌وگو":["Ready to chat","Listo para conversar","Prêt à discuter","Bereit zum Chatten","可以开始对话"]
,"حساب متصل است":["Account connected","Cuenta conectada","Compte connecté","Konto verbunden","账户已连接"]
,"ورود لازم است":["Login required","Se requiere iniciar sesión","Connexion requise","Anmeldung erforderlich","需要登录"]
,"پاسخ آماده شد":["Response ready","Respuesta lista","Réponse prête","Antwort bereit","回复已准备好"]
,"درخواست متوقف شد.":["Request stopped.","Solicitud detenida.","Demande arrêtée.","Anfrage gestoppt.","请求已停止。"]
,"پاسخ دریافت نشد.":["No response received.","No se recibió respuesta.","Aucune réponse reçue.","Keine Antwort erhalten.","未收到回复。"]
,"پاسخ کپی شد.":["Response copied.","Respuesta copiada.","Réponse copiée.","Antwort kopiert.","回复已复制。"]
,"بازخورد ثبت شد.":["Feedback saved.","Comentarios guardados.","Avis enregistré.","Feedback gespeichert.","反馈已保存。"]
,"اشتراک‌گذاری":["Share","Compartir","Partager","Teilen","分享"]
,"کپی":["Copy","Copiar","Copier","Kopieren","复制"]
,"ویرایش":["Edit","Editar","Modifier","Bearbeiten","编辑"]
,"تولید مجدد":["Regenerate","Regenerar","Régénérer","Neu generieren","重新生成"]
,"بلندخوانی":["Read aloud","Leer en voz alta","Lire à voix haute","Vorlesen","朗读"]
,"جست‌وجوی وب را روشن کن.":["Turn on web search.","Activa la búsqueda web.","Activez la recherche web.","Aktiviere die Websuche.","开启网页搜索。"]

,"خانه":["Home","Inicio","Accueil","Startseite","首页"]
,"بازی‌ها":["Games","Juegos","Jeux","Spiele","游戏"]
,"انجمن بازیکنان":["Player community","Comunidad de jugadores","Communauté de joueurs","Spieler-Community","玩家社区"]
,"گفتگوها":["Chats","Chats","Discussions","Chats","聊天"]
,"گفت‌وگوها":["Chats","Chats","Discussions","Chats","聊天"]
,"مخاطبین":["Contacts","Contactos","Contacts","Kontakte","联系人"]
,"تنظیمات":["Settings","Configuración","Paramètres","Einstellungen","设置"]
,"پروفایل":["Profile","Perfil","Profil","Profil","个人资料"]
,"همه":["All","Todos","Tout","Alle","全部"]
,"خوانده‌نشده":["Unread","No leídos","Non lus","Ungelesen","未读"]
,"شخصی":["Personal","Personal","Personnel","Persönlich","个人"]
,"سنجاق‌شده":["Pinned","Fijados","Épinglés","Angeheftet","已置顶"]
,"جست‌وجوی گفتگوها":["Search chats","Buscar chats","Rechercher des discussions","Chats suchen","搜索聊天"]
,"پیام‌ها":["Messages","Mensajes","Messages","Nachrichten","消息"]
,"پیام جدید":["New message","Mensaje nuevo","Nouveau message","Neue Nachricht","新消息"]
,"ارسال پیام":["Send message","Enviar mensaje","Envoyer un message","Nachricht senden","发送消息"]
,"ارسال فایل":["Send file","Enviar archivo","Envoyer un fichier","Datei senden","发送文件"]
,"پیوست":["Attachment","Adjunto","Pièce jointe","Anhang","附件"]
,"پاسخ":["Reply","Responder","Répondre","Antworten","回复"]
,"کپی":["Copy","Copiar","Copier","Kopieren","复制"]
,"ذخیره در گالری":["Save to gallery","Guardar en galería","Enregistrer dans la galerie","In Galerie speichern","保存到图库"]
,"فوروارد":["Forward","Reenviar","Transférer","Weiterleiten","转发"]
,"سنجاق کردن":["Pin","Fijar","Épingler","Anheften","置顶"]
,"حذف":["Delete","Eliminar","Supprimer","Löschen","删除"]
,"ویرایش پیام":["Edit message","Editar mensaje","Modifier le message","Nachricht bearbeiten","编辑消息"]
,"واکنش‌ها":["Reactions","Reacciones","Réactions","Reaktionen","回应"]
,"در حال تایپ…":["Typing…","Escribiendo…","Écrit…","Schreibt…","正在输入…"]
,"آنلاین":["Online","En línea","En ligne","Online","在线"]
,"آخرین بازدید":["Last seen","Última vez","Vu récemment","Zuletzt gesehen","最后上线"]
,"پیام خوانده شد":["Message read","Mensaje leído","Message lu","Nachricht gelesen","消息已读"]
,"پیام ارسال شد":["Message sent","Mensaje enviado","Message envoyé","Nachricht gesendet","消息已发送"]
,"گفتگوی خصوصی":["Private chat","Chat privado","Discussion privée","Privater Chat","私聊"]
,"انتخاب گفتگو":["Select a chat","Seleccionar un chat","Choisir une discussion","Chat auswählen","选择聊天"]
,"برای شروع گفتگو یک بازیکن را انتخاب کن.":["Choose a player to start a conversation.","Elige un jugador para iniciar una conversación.","Choisissez un joueur pour commencer une discussion.","Wähle einen Spieler, um einen Chat zu starten.","选择一位玩家开始聊天。"]
,"بازگشت به گفتگوها":["Back to chats","Volver a los chats","Retour aux discussions","Zurück zu Chats","返回聊天列表"]
,"گفتگوهای خصوصی":["Private chats","Chats privados","Discussions privées","Private Chats","私聊"]
,"صندوق ورودی":["Inbox","Bandeja de entrada","Boîte de réception","Posteingang","收件箱"]
,"پوشه گفتگو":["Chat folder","Carpeta de chat","Dossier de discussion","Chat-Ordner","聊天文件夹"]
,"همه پوشه‌ها":["All folders","Todas las carpetas","Tous les dossiers","Alle Ordner","所有文件夹"]
,"مرتب‌سازی گفتگوها":["Sort chats","Ordenar chats","Trier les discussions","Chats sortieren","排序聊天"]
,"جدیدترین":["Newest","Más recientes","Plus récents","Neueste","最新"]
,"قدیمی‌ترین":["Oldest","Más antiguos","Plus anciens","Älteste","最早"]
,"اعلان‌ها":["Notifications","Notificaciones","Notifications","Benachrichtigungen","通知"]
,"درباره PlayVault":["About PlayVault","Acerca de PlayVault","À propos de PlayVault","Über PlayVault","关于 PlayVault"]
,"سایت رسمی":["Official website","Sitio web oficial","Site officiel","Offizielle Website","官方网站"]
,"کانال تلگرام":["Telegram channel","Canal de Telegram","Canal Telegram","Telegram-Kanal","Telegram 频道"]
,"پیشنهادات":["Suggestions","Sugerencias","Suggestions","Vorschläge","建议"]
,"گزارش باگ":["Bug report","Informe de errores","Signaler un bug","Fehler melden","错误报告"]
,"گزارش مشکل":["Report a problem","Informar un problema","Signaler un problème","Problem melden","报告问题"]
,"در حال بارگذاری گفتگوها…":["Loading chats…","Cargando chats…","Chargement des discussions…","Chats werden geladen…","正在加载聊天…"]
,"هنوز گفتگویی نداری.":["You don't have any chats yet.","Todavía no tienes chats.","Vous n'avez pas encore de discussion.","Du hast noch keine Chats.","你还没有聊天。"]
,"ابتدا وارد حساب آنلاین شو.":["Sign in to your online account first.","Primero inicia sesión en tu cuenta.","Connectez-vous d'abord à votre compte.","Melde dich zuerst bei deinem Online-Konto an.","请先登录在线账户。"]
,"صندوق ورودی بارگذاری نشد:":["Inbox could not be loaded:","No se pudo cargar la bandeja:","Impossible de charger la boîte de réception :","Posteingang konnte nicht geladen werden:","无法加载收件箱："]
,"پخش":["Play","Reproducir","Lire","Abspielen","播放"]
,"توقف":["Stop","Detener","Arrêter","Stopp","停止"]
,"تماس صوتی":["Voice call","Llamada de voz","Appel vocal","Sprachanruf","语音通话"]
,"تماس تصویری":["Video call","Videollamada","Appel vidéo","Videoanruf","视频通话"]
,"پروفایل بازیکن":["Player profile","Perfil del jugador","Profil du joueur","Spielerprofil","玩家资料"]
,"دنبال کردن":["Follow","Seguir","Suivre","Folgen","关注"]
,"لغو دنبال‌کردن":["Unfollow","Dejar de seguir","Ne plus suivre","Entfolgen","取消关注"]
,"مسدود کردن":["Block","Bloquear","Bloquer","Blockieren","屏蔽"]
,"گزارش کاربر":["Report user","Reportar usuario","Signaler l’utilisateur","Nutzer melden","举报用户"]
,"همیار":["Hamyar","Asistente","Assistant","Assistent","助手"]
,"نسخه جدید در دسترس است":["A new version is available","Hay una nueva versión disponible","Une nouvelle version est disponible","Eine neue Version ist verfügbar","有新版本可用"]
,"به‌روزرسانی":["Update","Actualizar","Mettre à jour","Aktualisieren","更新"]
,"نصب":["Install","Instalar","Installer","Installieren","安装"]
,"باز کردن":["Open","Abrir","Ouvrir","Öffnen","打开"]

,"بازیکن":["Player","Jugador","Joueur","Spieler","玩家"]
,"کاربر":["User","Usuario","Utilisateur","Benutzer","用户"]
,"پیام ارسال‌شده":["Sent message","Mensaje enviado","Message envoyé","Gesendete Nachricht","已发送消息"]
};
"ورود با رمز فعلی":["Sign in with your current password","Inicia sesión con tu contraseña actual","Connectez-vous avec votre mot de passe actuel","Melde dich mit deinem bisherigen Passwort an","使用当前密码登录"],
"حداقل ۱۲ کاراکتر فقط برای ثبت‌نام است.":["The 12-character minimum applies to new registrations only.","El mínimo de 12 caracteres solo se aplica a los nuevos registros.","Le minimum de 12 caractères s’applique uniquement aux nouvelles inscriptions.","Die Mindestlänge von 12 Zeichen gilt nur für neue Registrierungen.","12 个字符的最低要求仅适用于新注册。"],
"به‌زودی":["Coming soon","Próximamente","Bientôt disponible","Demnächst","即将推出"],
"نسخه ویندوز هنوز منتشر نشده است":["The Windows version has not been released yet","La versión de Windows aún no se ha publicado","La version Windows n’est pas encore publiée","Die Windows-Version wurde noch nicht veröffentlicht","Windows 版本尚未发布"],
"فعلاً منتشر نشده است":["Not released yet","Aún no se ha publicado","Pas encore publié","Noch nicht veröffentlicht","尚未发布"],
"نسخه مناسب دستگاهت را انتخاب کن.":["Choose the version for your device.","Elige la versión para tu dispositivo.","Choisissez la version adaptée à votre appareil.","Wähle die Version für dein Gerät.","选择适合你设备的版本。"],
"دانلود اپلیکیشن PlayVault":["Download the PlayVault app","Descargar la aplicación PlayVault","Télécharger l’application PlayVault","PlayVault-App herunterladen","下载 PlayVault 应用"],
"راه‌های ارتباطی PlayVault":["PlayVault contact channels","Canales de contacto de PlayVault","Moyens de contact PlayVault","PlayVault-Kontaktmöglichkeiten","PlayVault 联系方式"],
"کانال رسمی ایتا":["Official Eitaa channel","Canal oficial de Eitaa","Canal officiel Eitaa","Offizieller Eitaa-Kanal","Eitaa 官方频道"],
"کانال رسمی تلگرام":["Official Telegram channel","Canal oficial de Telegram","Canal Telegram officiel","Offizieller Telegram-Kanal","Telegram 官方频道"],
"کانال رسمی PlayVault را در پیام‌رسان دلخواهت دنبال کن.":["Follow the official PlayVault channel on your preferred messenger.","Sigue el canal oficial de PlayVault en tu mensajero preferido.","Suivez le canal officiel de PlayVault sur votre messagerie préférée.","Folge dem offiziellen PlayVault-Kanal in deinem bevorzugten Messenger.","在你常用的通讯应用中关注 PlayVault 官方频道。"],
"برای ورود با لینک ایمیل باید حساب از قبل ساخته شده باشد؛ اگر حساب نداری، ابتدا «ساخت حساب جدید» را انتخاب کن.":["Email-link sign-in requires an existing account. If you do not have one, choose Create new account first.","El acceso por enlace de correo requiere una cuenta existente. Si no tienes una, elige primero Crear una cuenta nueva.","La connexion par lien e-mail nécessite un compte existant. Si vous n’en avez pas, choisissez d’abord Créer un compte.","Die Anmeldung per E-Mail-Link erfordert ein bestehendes Konto. Wenn du keines hast, wähle zuerst Neues Konto erstellen.","邮箱链接登录需要已有账户。如果还没有账户，请先选择创建新账户。"],
"برای انجام این کار دسترسی کافی وجود ندارد؛ دوباره وارد حساب شو یا با مدیر تماس بگیر.":["You do not have permission to do this. Sign in again or contact an administrator.","No tienes permiso para hacerlo. Vuelve a iniciar sesión o contacta con un administrador.","Vous n’avez pas l’autorisation d’effectuer cette action. Reconnectez-vous ou contactez un administrateur.","Du hast keine Berechtigung dafür. Melde dich erneut an oder wende dich an einen Administrator.","你没有执行此操作的权限。请重新登录或联系管理员。"],
"اطلاعات مرتبط با این درخواست دیگر در دسترس نیست؛ صفحه را تازه‌سازی کن و دوباره تلاش کن.":["The information related to this request is no longer available. Refresh and try again.","La información relacionada con esta solicitud ya no está disponible. Actualiza e inténtalo de nuevo.","Les informations liées à cette demande ne sont plus disponibles. Actualisez et réessayez.","Die zugehörigen Informationen sind nicht mehr verfügbar. Aktualisiere die Seite und versuche es erneut.","此请求相关的信息已不可用。请刷新页面后重试。"],
"اطلاعات واردشده با شرایط این بخش سازگار نیست؛ ورودی‌ها را بررسی کن.":["The information entered does not meet this section's requirements. Check your input.","La información introducida no cumple los requisitos de esta sección. Revisa los datos.","Les informations saisies ne respectent pas les exigences de cette section. Vérifiez votre saisie.","Die eingegebenen Informationen erfüllen die Anforderungen dieses Bereichs nicht. Prüfe deine Eingaben.","输入的信息不符合此部分的要求。请检查输入内容。"],
const languages=['en','es','fr','de','zh-CN'];
const dictionaries={fa:{}}; for(const [fa,values] of Object.entries(rows)){dictionaries.fa[fa]=fa;languages.forEach((lang,i)=>{(dictionaries[lang]||(dictionaries[lang]={}))[fa]=values[i];});}
const reverse={}; for(const lang of Object.keys(dictionaries)){reverse[lang]={};for(const [fa,value] of Object.entries(dictionaries[lang]))reverse[lang][value]=fa;}
const nodeOriginals=new WeakMap(), attrOriginals=new WeakMap();
let current='fa', applying=false;
function sourceText(value){if(rows[value]!==undefined)return value;for(const lang of languages){const found=reverse[lang][value];if(found)return found;}return value;}
function translateNode(node){
 if(!node||node.nodeType!==3)return;
 const raw=node.nodeValue||'', trimmed=raw.trim(); if(!trimmed)return;
 const parent=node.parentElement;if(!parent||parent.closest('script,style,noscript,textarea,[contenteditable="true"],.notranslate,[translate="no"]'))return;
 const saved=nodeOriginals.get(node);const original=saved&&saved.rendered===trimmed?saved.original:sourceText(trimmed);if(!rows[original]&&original!==trimmed)return;
 const translated=(dictionaries[current]&&dictionaries[current][original])||original;
 const lead=raw.match(/^\s*/)?.[0]||'',tail=raw.match(/\s*$/)?.[0]||'';
 const next=lead+translated+tail;nodeOriginals.set(node,{original,rendered:translated});if(node.nodeValue!==next)node.nodeValue=next;
}
function translateAttributes(el){
 if(!el||el.nodeType!==1||el.closest('script,style,noscript,.notranslate,[translate="no"]'))return;
 ['placeholder','title','aria-label'].forEach(key=>{
  if(!el.hasAttribute(key))return;let store=attrOriginals.get(el);if(!store){store={};attrOriginals.set(el,store);}
  const raw=el.getAttribute(key),saved=store[key],original=saved&&saved.rendered===raw?saved.original:sourceText(raw);if(!rows[original]&&original!==raw)return;
  const translated=(dictionaries[current]&&dictionaries[current][original])||original;store[key]={original,rendered:translated};
  el.setAttribute(key,translated);
 });
}
function scan(root){
 if(!root)return;
 if(root.nodeType===3){translateNode(root);return;}
 if(root.nodeType===1)translateAttributes(root);
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;while((node=walker.nextNode()))translateNode(node);
 if(root.querySelectorAll)root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(translateAttributes);
}
function detectLanguage(value){const raw=String(value||'').trim().toLowerCase();if(raw.startsWith('fa')||raw.startsWith('prs'))return 'fa';if(raw.startsWith('zh'))return 'zh-CN';if(raw.startsWith('es'))return 'es';if(raw.startsWith('fr'))return 'fr';if(raw.startsWith('de'))return 'de';if(raw.startsWith('en'))return 'en';return 'fa';}
function setLanguage(code,source='user'){
 if(!dictionaries[code])code='fa';const previous=current;current=code;
 try{localStorage.setItem('pv_lang',code);if(source==='user')localStorage.setItem('pv_lang_user_choice','1');}catch(_){}
 document.documentElement.lang=code;document.documentElement.dir=code==='fa'?'rtl':'ltr';
 if(code!==previous||code!=='fa'){scan(document.body);translateAttributes(document.documentElement);}
 document.querySelectorAll('#pvLang,#pvLangProfile,[data-pv-lang-selector]').forEach(selector=>{if(selector.value!==code)selector.value=code;});
 document.dispatchEvent(new CustomEvent('pv:languagechange',{detail:{language:code,source}}));
}
function ensureProfileLanguageControl(){const profile=document.getElementById('profile');if(!profile||profile.querySelector('#pvProfileLanguageControl'))return;const head=profile.querySelector('.section-head');if(!head)return;const wrap=document.createElement('div');wrap.id='pvProfileLanguageControl';wrap.className='pv-profile-language-control panel';wrap.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 0;padding:12px 14px';wrap.innerHTML='<label for="pvLangProfile">🌐 زبان PlayVault</label><select id="pvLangProfile" data-pv-lang-selector aria-label="زبان PlayVault"><option value="fa">فارسی</option><option value="en">English</option><option value="es">Español</option><option value="fr">Français</option><option value="de">Deutsch</option><option value="zh-CN">中文</option></select>';wrap.querySelector('select').addEventListener('change',event=>setLanguage(event.target.value));head.insertAdjacentElement('afterend',wrap);wrap.querySelector('select').value=current;scan(wrap);}
window.PV_I18N={setLanguage,getLanguage:()=>current,detectLanguage,availableLanguages:['fa',...languages],translate:scan};
function boot(){
 const selector=document.getElementById('pvLang');
 if(selector){selector.innerHTML='<option value="fa">فارسی</option><option value="en">English</option><option value="es">Español</option><option value="fr">Français</option><option value="de">Deutsch</option><option value="zh-CN">中文</option>';selector.addEventListener('change',()=>setLanguage(selector.value));}
 let saved='',chosen=false;try{saved=localStorage.getItem('pv_lang')||'';chosen=localStorage.getItem('pv_lang_user_choice')==='1';}catch(_){}
 const nativeLocale=window.__pvNativeAppInfo?.locale;const detected=detectLanguage(nativeLocale||navigator.language||navigator.languages?.[0]);
 setLanguage(saved||detected,chosen?'user':'auto');
 ensureProfileLanguageControl();
 const observer=new MutationObserver(records=>{if(applying)return;applying=true;for(const record of records){if(record.type==='characterData')translateNode(record.target);else record.addedNodes.forEach(n=>scan(n));}applying=false;ensureProfileLanguageControl();});
 observer.observe(document.body,{subtree:true,childList:true,characterData:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();