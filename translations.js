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
,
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
"اطلاعات واردشده با شرایط این بخش سازگار نیست؛ ورودی‌ها را بررسی کن.":["The information entered does not meet this section's requirements. Check your input.","La información introducida no cumple los requisitos de esta sección. Revisa los datos.","Les informations saisies ne respectent pas les exigences de cette section. Vérifiez votre saisie.","Die eingegebenen Informationen erfüllen die Anforderungen dieses Bereichs nicht. Prüfe deine Eingaben.","输入的信息不符合此部分的要求。请检查输入内容。"]
,"وضعیت و دسترسی گروه":["Group status and access","Estado y acceso del grupo","État et accès du groupe","Gruppenstatus und Zugriff","群组状态与访问"]
,"وضعیت کانال و تعامل‌ها":["Channel status and interactions","Estado e interacciones del canal","État et interactions de la chaîne","Kanalstatus und Interaktionen","频道状态与互动"]
,"⚙️ گزینه‌ها و مدیریت گروه":["⚙️ Group options and management","⚙️ Opciones y gestión del grupo","⚙️ Options et gestion du groupe","⚙️ Gruppenoptionen und Verwaltung","⚙️ 群组选项与管理"]
,"⚙️ گزینه‌ها و مدیریت کانال":["⚙️ Channel options and management","⚙️ Opciones y gestión del canal","⚙️ Options et gestion de la chaîne","⚙️ Kanaloptionen und Verwaltung","⚙️ 频道选项与管理"]
,"وضعیت و ایمنی گفتگو":["Conversation status and safety","Estado y seguridad de la conversación","État et sécurité de la conversation","Chatstatus und Sicherheit","对话状态与安全"]
,"عضو هستی":["You are a member","Eres miembro","Vous êtes membre","Du bist Mitglied","你已加入"]
,"هنوز عضو نیستی":["You are not a member yet","Aún no eres miembro","Vous n’êtes pas encore membre","Du bist noch kein Mitglied","你尚未加入"]
,"دنبال می‌کنی":["Following","Siguiendo","Abonné","Abonniert","已关注"]
,"دنبال نمی‌کنی":["Not following","No sigues","Non abonné","Nicht abonniert","未关注"]
,"دانلود اپلیکیشن PlayVault":["Download the PlayVault app","Descargar la aplicación PlayVault","Télécharger l’application PlayVault","PlayVault-App herunterladen","下载 PlayVault 应用"]
,"نسخه مناسب دستگاهت را انتخاب کن.":["Choose the version for your device.","Elige la versión para tu dispositivo.","Choisissez la version adaptée à votre appareil.","Wähle die Version für dein Gerät.","选择适合你设备的版本。"]
,"نسخه دسکتاپ هنوز منتشر نشده است":["The desktop version is not released yet","La versión de escritorio aún no está disponible","La version de bureau n’est pas encore publiée","Die Desktop-Version ist noch nicht veröffentlicht","桌面版尚未发布"]
,"فعلاً فقط نسخه اندروید از این بخش قابل دریافت است؛ نسخه‌های iOS و Windows به‌زودی.":["Only the Android version is available here for now; iOS and Windows are coming soon.","Por ahora, aquí solo está disponible Android; iOS y Windows llegarán pronto.","Pour le moment, seule la version Android est disponible ici ; iOS et Windows arrivent bientôt.","Derzeit ist hier nur die Android-Version verfügbar; iOS und Windows folgen bald.","目前这里只提供 Android 版本；iOS 和 Windows 即将推出。"]
,"ساخت دعوت‌نامه":["Create invitation","Crear invitación","Créer une invitation","Einladung erstellen","创建邀请"]
,"خروج از گروه":["Leave group","Salir del grupo","Quitter le groupe","Gruppe verlassen","退出群组"]
,"ارسال پیام":["Send message","Enviar mensaje","Envoyer un message","Nachricht senden","发送消息"]
,"مسدودسازی":["Block","Bloquear","Bloquer","Blockieren","屏蔽"]
,"گزارش کاربر":["Report user","Reportar usuario","Signaler l’utilisateur","Benutzer melden","举报用户"]
,"تنظیمات و ابزارهای گفتگو":["Conversation settings and tools","Configuración y herramientas de conversación","Paramètres et outils de conversation","Chat-Einstellungen und Werkzeuge","对话设置与工具"]

,"اطلاعات حساب":["Account information","Información de la cuenta","Informations du compte","Kontoinformationen","账户信息"]
,"تأیید دومرحله‌ای":["Two-factor authentication","Autenticación en dos pasos","Authentification à deux facteurs","Zwei-Faktor-Authentifizierung","双重身份验证"]
,"راه‌اندازی تأیید دومرحله‌ای":["Set up two-factor authentication","Configurar autenticación en dos pasos","Configurer l’authentification à deux facteurs","Zwei-Faktor-Authentifizierung einrichten","设置双重身份验证"]
,"کد شش‌رقمی برنامه":["Six-digit authenticator code","Código de seis dígitos","Code d’authentification à six chiffres","Sechsstelliger Authentifizierungscode","六位身份验证代码"]
,"وضعیت تأیید دومرحله‌ای بررسی نشده است.":["Two-factor authentication status has not been checked.","Aún no se ha comprobado el estado de la autenticación en dos pasos.","L’état de l’authentification à deux facteurs n’a pas été vérifié.","Der Status der Zwei-Faktor-Authentifizierung wurde noch nicht geprüft.","尚未检查双重身份验证状态。"]
,"مدیریت حساب، امنیت و فعالیت‌های PlayVault در یک نگاه.":["Manage your PlayVault account, security, and activity at a glance.","Administra tu cuenta, seguridad y actividad de PlayVault de un vistazo.","Gérez votre compte, votre sécurité et votre activité PlayVault en un coup d’œil.","Verwalte dein PlayVault-Konto, Sicherheit und Aktivitäten auf einen Blick.","一览管理 PlayVault 账户、安全与活动。"]
,"مدیریت دریافت‌ها":["Manage downloads","Administrar descargas","Gérer les téléchargements","Downloads verwalten","管理下载"]
,"مأموریت‌ها و دستاوردها":["Missions and achievements","Misiones y logros","Missions et succès","Missionen und Erfolge","任务与成就"]
,"همه بازی‌ها":["All games","Todos los juegos","Tous les jeux","Alle Spiele","全部游戏"]
,"پیشنهاد من":["Recommended for me","Recomendados para mí","Recommandés pour moi","Meine Empfehlungen","为我推荐"]
,"محبوب‌ها":["Popular","Populares","Populaires","Beliebt","热门"]
,"اخیراً دیده‌شده":["Recently viewed","Vistos recientemente","Récemment consultés","Kürzlich angesehen","最近浏览"]
,"وضعیت زنده کاتالوگ":["Live catalog status","Estado del catálogo en vivo","État du catalogue en direct","Live-Katalogstatus","目录实时状态"]
,"اسکن آنلاین":["Online scan","Escaneo en línea","Analyse en ligne","Online-Scan","在线扫描"]
,"آخرین بررسی: هنوز انجام نشده":["Last checked: not yet","Última revisión: aún no realizada","Dernière vérification : pas encore effectuée","Zuletzt geprüft: noch nicht","上次检查：尚未执行"]
,"برای استفاده از بات، ابتدا وارد حساب آنلاین شو.":["Log in to your online account to use the bot.","Inicia sesión en tu cuenta para usar el bot.","Connectez-vous à votre compte pour utiliser le bot.","Melde dich an, um den Bot zu verwenden.","登录账户后即可使用机器人。"]
,"گفتگو بارگذاری نشد:":["Conversation could not be loaded:","No se pudo cargar la conversación:","Impossible de charger la conversation :","Chat konnte nicht geladen werden:","无法加载对话："]
,"این نام نمایشی قبلاً انتخاب شده است؛ نام دیگری انتخاب کن.":["This display name is already taken. Choose another.","Este nombre visible ya está en uso. Elige otro.","Ce nom affiché est déjà utilisé. Choisissez-en un autre.","Dieser Anzeigename ist bereits vergeben. Wähle einen anderen.","此显示名称已被使用，请选择其他名称。"]

};
Object.assign(rows,{
  "در حال بررسی اتصال امن": [
    "Checking secure connection",
    "Comprobando la conexión segura",
    "Vérification de la connexion sécurisée",
    "Sichere Verbindung wird geprüft",
    "正在检查安全连接"
  ],
  "برای ورود به PlayVault، اتصال به سرویس‌های اصلی در حال بررسی است.": [
    "PlayVault is checking its core services before sign-in.",
    "PlayVault está comprobando sus servicios principales antes de iniciar sesión.",
    "PlayVault vérifie ses services principaux avant la connexion.",
    "PlayVault überprüft vor der Anmeldung seine Kerndienste.",
    "PlayVault 正在登录前检查核心服务。"
  ],
  "در حال بررسی ارتباط با سرور…": [
    "Checking server connection…",
    "Comprobando la conexión con el servidor…",
    "Vérification de la connexion au serveur…",
    "Serververbindung wird geprüft…",
    "正在检查服务器连接…"
  ],
  "بررسی دوباره اتصال": [
    "Check connection again",
    "Volver a comprobar la conexión",
    "Vérifier à nouveau la connexion",
    "Verbindung erneut prüfen",
    "重新检查连接"
  ],
  "اطلاعات ذخیره‌شدهٔ محلی پاک نمی‌شوند. امکانات آنلاین پس از برقراری ارتباط دوباره فعال خواهند شد.": [
    "Your locally saved data will not be deleted. Online features will return when the connection is restored.",
    "Tus datos guardados localmente no se eliminarán. Las funciones en línea volverán cuando se restablezca la conexión.",
    "Vos données enregistrées localement ne seront pas supprimées. Les fonctions en ligne reviendront une fois la connexion rétablie.",
    "Lokal gespeicherte Daten werden nicht gelöscht. Online-Funktionen sind nach Wiederherstellung der Verbindung wieder verfügbar.",
    "本地保存的数据不会删除。连接恢复后，在线功能将重新启用。"
  ],
  "بازی کن • کشف کن • نقد بنویس": [
    "Play • Discover • Review",
    "Juega • Descubre • Opina",
    "Joue • Découvre • Évalue",
    "Spiele • Entdecke • Bewerte",
    "游玩 • 探索 • 评价"
  ],
  "ماجراجویی": [
    "Adventure",
    "Aventura",
    "Aventure",
    "Abenteuer",
    "冒险"
  ],
  "بعدی تو": [
    "Your next",
    "Tu próxima",
    "Ta prochaine",
    "Dein nächstes",
    "你的下一场"
  ],
  "چندسکویی": [
    "Cross-platform",
    "Multiplataforma",
    "Multiplateforme",
    "Plattformübergreifend",
    "跨平台"
  ],
  "رایانه • کنسول • موبایل": [
    "PC • Console • Mobile",
    "PC • Consola • Móvil",
    "PC • Console • Mobile",
    "PC • Konsole • Mobil",
    "电脑 • 主机 • 手机"
  ],
  "دنیای بازی‌ها،": [
    "The world of games,",
    "El mundo de los juegos,",
    "Le monde du jeu,",
    "Die Welt der Spiele,",
    "游戏世界，"
  ],
  "در یک جا.": [
    "all in one place.",
    "todo en un solo lugar.",
    "tout au même endroit.",
    "alles an einem Ort.",
    "尽在一处。"
  ],
  "بازی بعدی‌ات را کشف کن، با جامعه بازیکن‌ها ارتباط بگیر و مسیر بازی‌ات را ادامه بده.": [
    "Discover your next game, connect with players, and continue your gaming journey.",
    "Descubre tu próximo juego, conecta con otros jugadores y continúa tu aventura.",
    "Découvre ton prochain jeu, échange avec la communauté et poursuis ton parcours.",
    "Entdecke dein nächstes Spiel, vernetze dich mit Spielern und setze deinen Weg fort.",
    "发现下一款游戏，与玩家社区交流，继续你的游戏旅程。"
  ],
  "ورود به انجمن": [
    "Open community",
    "Entrar en la comunidad",
    "Accéder à la communauté",
    "Community öffnen",
    "进入社区"
  ],
  "خوش آمدی": [
    "Welcome",
    "Bienvenido",
    "Bienvenue",
    "Willkommen",
    "欢迎"
  ],
  "مسیر بازی و فعالیت‌هایت را از اینجا دنبال کن.": [
    "Track your games and activity from here.",
    "Sigue tus juegos y tu actividad desde aquí.",
    "Suis tes jeux et ton activité depuis ici.",
    "Verfolge hier deine Spiele und Aktivitäten.",
    "在这里查看你的游戏和活动。"
  ],
  "داشبورد شخصی": [
    "Personal dashboard",
    "Panel personal",
    "Tableau de bord personnel",
    "Persönliches Dashboard",
    "个人面板"
  ],
  "بازی‌های دیده‌شده": [
    "Viewed games",
    "Juegos vistos",
    "Jeux consultés",
    "Angesehene Spiele",
    "已查看的游戏"
  ],
  "بازی‌های کتابخانه": [
    "Library games",
    "Juegos de la biblioteca",
    "Jeux de la bibliothèque",
    "Spiele in der Bibliothek",
    "游戏库中的游戏"
  ],
  "اعلان‌های خوانده‌نشده": [
    "Unread notifications",
    "Notificaciones sin leer",
    "Notifications non lues",
    "Ungelesene Benachrichtigungen",
    "未读通知"
  ],
  "بازی‌های اخیر": [
    "Recent games",
    "Juegos recientes",
    "Jeux récents",
    "Zuletzt gespielte Spiele",
    "最近游戏"
  ],
  "هنوز بازی‌ای باز نکرده‌ای.": [
    "You haven't opened a game yet.",
    "Aún no has abierto ningún juego.",
    "Tu n’as encore ouvert aucun jeu.",
    "Du hast noch kein Spiel geöffnet.",
    "你还没有打开过游戏。"
  ],
  "پیشنهادهای هوشمند": [
    "Smart recommendations",
    "Recomendaciones inteligentes",
    "Recommandations intelligentes",
    "Intelligente Empfehlungen",
    "智能推荐"
  ],
  "با ذخیره چند بازی، پیشنهادها دقیق‌تر می‌شوند.": [
    "Save a few games to improve your recommendations.",
    "Guarda algunos juegos para mejorar tus recomendaciones.",
    "Enregistre quelques jeux pour améliorer tes recommandations.",
    "Speichere einige Spiele, um Empfehlungen zu verbessern.",
    "收藏几款游戏，让推荐更准确。"
  ],
  "خلاصه فعالیت": [
    "Activity summary",
    "Resumen de actividad",
    "Résumé de l’activité",
    "Aktivitätsübersicht",
    "活动摘要"
  ],
  "فعالیت‌های حساب پس از ورود نمایش داده می‌شوند.": [
    "Account activity appears after you sign in.",
    "La actividad de la cuenta aparecerá después de iniciar sesión.",
    "L’activité du compte s’affichera après la connexion.",
    "Kontobewegungen werden nach der Anmeldung angezeigt.",
    "登录后会显示账户活动。"
  ],
  "از کجا شروع کنیم؟": [
    "Where should we start?",
    "¿Por dónde empezamos?",
    "Par où commencer ?",
    "Wo fangen wir an?",
    "从哪里开始？"
  ],
  "همه‌چیز با یک لمس در دسترس است.": [
    "Everything is one tap away.",
    "Todo está a un toque.",
    "Tout est accessible en un geste.",
    "Alles ist nur einen Fingertipp entfernt.",
    "轻点一下即可访问所有内容。"
  ],
  "دنیای PlayVault": [
    "The world of PlayVault",
    "El mundo de PlayVault",
    "L’univers PlayVault",
    "Die Welt von PlayVault",
    "PlayVault 世界"
  ],
  "کشف، جست‌وجو و بررسی بازی‌ها": [
    "Discover, search, and review games",
    "Descubre, busca y reseña juegos",
    "Découvre, recherche et évalue des jeux",
    "Entdecke, suche und bewerte Spiele",
    "发现、搜索和评价游戏"
  ],
  "گفت‌وگو و اشتراک تجربه": [
    "Chat and share experiences",
    "Chatea y comparte experiencias",
    "Discute et partage tes expériences",
    "Chatte und teile Erfahrungen",
    "交流并分享体验"
  ],
  "ارتباط مستقیم با کاربران": [
    "Connect directly with users",
    "Conecta directamente con usuarios",
    "Échange directement avec les utilisateurs",
    "Direkter Kontakt mit Nutzern",
    "与用户直接交流"
  ],
  "پیشرفت و قابلیت‌های تازه": [
    "Progress and new features",
    "Progreso y nuevas funciones",
    "Progression et nouvelles fonctionnalités",
    "Fortschritt und neue Funktionen",
    "进度与新功能"
  ],
  "XP، چالش‌ها و جدول بازیکنان": [
    "XP, challenges, and player leaderboard",
    "XP, desafíos y clasificación de jugadores",
    "XP, défis et classement des joueurs",
    "XP, Herausforderungen und Rangliste",
    "经验值、挑战和玩家排行榜"
  ],
  "حساب و فعالیت‌های شخصی": [
    "Personal account and activity",
    "Cuenta y actividad personal",
    "Compte et activité personnels",
    "Persönliches Konto und Aktivitäten",
    "个人账户和活动"
  ],
  "دسترسی به موارد ذخیره‌شده": [
    "Access saved items",
    "Accede a los elementos guardados",
    "Accéder aux éléments enregistrés",
    "Zugriff auf gespeicherte Elemente",
    "访问已保存的项目"
  ],
  "پیش‌نمایش و همه اعلان‌ها": [
    "Preview and all notifications",
    "Vista previa y todas las notificaciones",
    "Aperçu et toutes les notifications",
    "Vorschau und alle Benachrichtigungen",
    "预览和全部通知"
  ],
  "ارسال نظر و پیشنهاد برای PlayVault": [
    "Send feedback and suggestions to PlayVault",
    "Envía comentarios y sugerencias a PlayVault",
    "Envoyez vos avis et suggestions à PlayVault",
    "Sende Feedback und Vorschläge an PlayVault",
    "向 PlayVault 发送反馈和建议"
  ],
  "ابزار تحلیل محتوای متنی": [
    "Text content analysis tool",
    "Herramienta de análisis de texto",
    "Outil d’analyse de texte",
    "Werkzeug zur Textanalyse",
    "文本分析工具"
  ],
  "گفت‌وگو و راهنمایی هوشمند PlayVault": [
    "Chat and smart guidance from PlayVault",
    "Chat y asistencia inteligente de PlayVault",
    "Discussion et assistance intelligente de PlayVault",
    "Chat und intelligente Hilfe von PlayVault",
    "PlayVault 智能对话与指导"
  ],
  "آمار، کاربران، امنیت، انتشار و ابزارهای اختصاصی": [
    "Stats, users, security, releases, and exclusive tools",
    "Estadísticas, usuarios, seguridad, lanzamientos y herramientas exclusivas",
    "Statistiques, utilisateurs, sécurité, versions et outils exclusifs",
    "Statistiken, Nutzer, Sicherheit, Releases und exklusive Werkzeuge",
    "统计、用户、安全、发布和专属工具"
  ],
  "ساخت سایت و اپ با گفت‌وگوی فارسی و پیش‌نمایش زنده": [
    "Build websites and apps with Persian chat and live preview",
    "Crea sitios y aplicaciones con chat en persa y vista previa en vivo",
    "Crée des sites et des applications avec un chat en persan et un aperçu en direct",
    "Erstelle Websites und Apps mit persischem Chat und Live-Vorschau",
    "通过波斯语对话和实时预览创建网站与应用"
  ],
  "اطلاعات و معرفی پروژه": [
    "Project information and overview",
    "Información y presentación del proyecto",
    "Informations et présentation du projet",
    "Projektinformationen und Überblick",
    "项目信息与介绍"
  ],
  "پنل مدیریت PlayVault": [
    "PlayVault admin panel",
    "Panel de administración de PlayVault",
    "Panneau d’administration PlayVault",
    "PlayVault-Verwaltungsbereich",
    "PlayVault 管理面板"
  ],
  "ورود یا خروج از حساب کاربری": [
    "Sign in or out of your account",
    "Inicia o cierra sesión",
    "Se connecter ou se déconnecter",
    "An- oder abmelden",
    "登录或退出账户"
  ],
  "زبان سایت": [
    "Site language",
    "Idioma del sitio",
    "Langue du site",
    "Website-Sprache",
    "网站语言"
  ],
  "انتخاب زبان نمایش PlayVault": [
    "Choose the PlayVault display language",
    "Elige el idioma de PlayVault",
    "Choisissez la langue d’affichage de PlayVault",
    "Wähle die Anzeigesprache von PlayVault",
    "选择 PlayVault 显示语言"
  ],
  "فعلاً فقط نسخه اندروید از این بخش قابل دریافت است؛ نسخه‌های iOS و Windows به‌زودی.": [
    "Only the Android version is available here for now; iOS and Windows are coming soon.",
    "Por ahora, aquí solo está disponible Android; iOS y Windows llegarán pronto.",
    "Pour le moment, seule la version Android est disponible ici ; iOS et Windows arrivent bientôt.",
    "Derzeit ist hier nur die Android-Version verfügbar; iOS und Windows folgen in Kürze.",
    "目前这里只提供 Android 版本；iOS 和 Windows 即将推出。"
  ],
  "آماده‌ای وارد بازی شوی؟": [
    "Ready to jump in?",
    "¿Listo para empezar?",
    "Prêt à te lancer ?",
    "Bereit loszulegen?",
    "准备好开始了吗？"
  ],
  "کتابخانه PlayVault منتظر کشف بعدی توست.": [
    "The PlayVault library is waiting for your next discovery.",
    "La biblioteca de PlayVault espera tu próximo descubrimiento.",
    "La bibliothèque PlayVault attend ta prochaine découverte.",
    "Die PlayVault-Bibliothek wartet auf deine nächste Entdeckung.",
    "PlayVault 游戏库期待你的下一次发现。"
  ],
  "شروع کن": [
    "Get started",
    "Comenzar",
    "Commencer",
    "Loslegen",
    "开始"
  ],
  "به دنیای بازی‌ها": [
    "Welcome to gaming",
    "Bienvenido al mundo de los juegos",
    "Bienvenue dans l’univers du jeu",
    "Willkommen in der Spielewelt",
    "欢迎来到游戏世界"
  ],
  "برای ورود به کتابخانه شخصی، ذخیره علاقه‌مندی‌ها، ثبت نقد و استفاده از امکانات انجمن، وارد حساب شو یا حساب جدید بساز.": [
    "Sign in or create an account to use your personal library, save favorites, write reviews, and join the community.",
    "Inicia sesión o crea una cuenta para usar tu biblioteca, guardar favoritos, escribir reseñas y participar en la comunidad.",
    "Connecte-toi ou crée un compte pour utiliser ta bibliothèque, enregistrer des favoris, publier des avis et rejoindre la communauté.",
    "Melde dich an oder erstelle ein Konto, um deine Bibliothek zu nutzen, Favoriten zu speichern, Bewertungen zu schreiben und der Community beizutreten.",
    "登录或创建账户以使用个人游戏库、收藏游戏、撰写评价并加入社区。"
  ],
  "با ایمیل یا تلگرام وارد PlayVault شو؛ هر روش مسیر ورود مستقل خودش را دارد.": [
    "Sign in to PlayVault with email or Telegram; each method has its own sign-in flow.",
    "Inicia sesión en PlayVault con correo o Telegram; cada método tiene su propio proceso.",
    "Connecte-toi à PlayVault par e-mail ou Telegram ; chaque méthode a son propre parcours.",
    "Melde dich per E-Mail oder Telegram bei PlayVault an; jede Methode hat einen eigenen Anmeldeablauf.",
    "使用邮箱或 Telegram 登录 PlayVault；每种方式都有独立的登录流程。"
  ],
  "ورود یا ساخت حساب": [
    "Sign in or create an account",
    "Iniciar sesión o crear cuenta",
    "Connexion ou création de compte",
    "Anmelden oder Konto erstellen",
    "登录或创建账户"
  ],
  "✉️ ورود با ایمیل": [
    "✉️ Sign in with email",
    "✉️ Iniciar sesión con correo",
    "✉️ Connexion par e-mail",
    "✉️ Mit E-Mail anmelden",
    "✉️ 邮箱登录"
  ],
  "ایمیل": [
    "Email",
    "Correo electrónico",
    "E-mail",
    "E-Mail",
    "电子邮件"
  ],
  "رمز عبور": [
    "Password",
    "Contraseña",
    "Mot de passe",
    "Passwort",
    "密码"
  ],
  "ورود دائمی در این دستگاه": [
    "Stay signed in on this device",
    "Mantener la sesión en este dispositivo",
    "Rester connecté sur cet appareil",
    "Auf diesem Gerät angemeldet bleiben",
    "在此设备保持登录"
  ],
  "تأیید امنیتی Cloudflare": [
    "Cloudflare security check",
    "Verificación de seguridad de Cloudflare",
    "Vérification de sécurité Cloudflare",
    "Cloudflare-Sicherheitsprüfung",
    "Cloudflare 安全验证"
  ],
  "جست‌وجو و فیلترها را با هم ترکیب کن.": [
    "Combine search and filters.",
    "Combina la búsqueda y los filtros.",
    "Combinez la recherche et les filtres.",
    "Kombiniere Suche und Filter.",
    "组合使用搜索和筛选。"
  ],
  "همه قیمت‌ها": [
    "All prices",
    "Todos los precios",
    "Tous les prix",
    "Alle Preise",
    "所有价格"
  ],
  "هر امتیازی": [
    "Any rating",
    "Cualquier valoración",
    "Toute note",
    "Jede Bewertung",
    "任何评分"
  ],
  "محبوبیت سرور": [
    "Server popularity",
    "Popularidad del servidor",
    "Popularité du serveur",
    "Server-Beliebtheit",
    "服务器热度"
  ],
  "کتابخانه یکپارچه در حال آماده‌سازی است…": [
    "The unified library is being prepared…",
    "La biblioteca unificada se está preparando…",
    "La bibliothèque unifiée est en préparation…",
    "Die einheitliche Bibliothek wird vorbereitet…",
    "统一游戏库正在准备中…"
  ],
  "سطح بازی‌ات را": [
    "Level up your game",
    "Sube de nivel tu juego",
    "Fais évoluer ton jeu",
    "Bring dein Spielerlebnis auf das nächste Level",
    "提升你的游戏体验"
  ],
  "ارتقا بده": [
    "Level up",
    "Sube de nivel",
    "Passe au niveau supérieur",
    "Steigere dein Level",
    "升级"
  ],
  "امکانات بیشتر و تجربه‌ای یکپارچه در PlayVault.": [
    "More features and a unified PlayVault experience.",
    "Más funciones y una experiencia unificada en PlayVault.",
    "Plus de fonctionnalités et une expérience unifiée sur PlayVault.",
    "Mehr Funktionen und ein einheitliches PlayVault-Erlebnis.",
    "更多功能与统一的 PlayVault 体验。"
  ],
  "وضعیت حساب: در حال بررسی…": [
    "Account status: checking…",
    "Estado de la cuenta: comprobando…",
    "État du compte : vérification…",
    "Kontostatus: wird geprüft…",
    "账户状态：正在检查…"
  ],
  "قیمت‌ها پیشنهادی نسخه بتا هستند و مبلغ نهایی در سرور تعیین می‌شود.": [
    "Beta prices are indicative; the final amount is determined by the server.",
    "Los precios beta son orientativos; el importe final lo determina el servidor.",
    "Les prix bêta sont indicatifs ; le montant final est déterminé par le serveur.",
    "Beta-Preise sind Richtwerte; der endgültige Betrag wird vom Server festgelegt.",
    "测试版价格仅供参考；最终金额由服务器确定。"
  ],
  "🌐 انجمن رسمی PlayVault": [
    "🌐 Official PlayVault community",
    "🌐 Comunidad oficial de PlayVault",
    "🌐 Communauté officielle PlayVault",
    "🌐 Offizielle PlayVault-Community",
    "🌐 PlayVault 官方社区"
  ],
  "یک فضای عمومی برای گفت‌وگو؛ پیام‌ها در سرور ذخیره می‌شوند، پس اطلاعات خصوصی نفرست.": [
    "A public discussion space; messages are stored on the server, so do not share private information.",
    "Un espacio público de conversación; los mensajes se guardan en el servidor, así que no compartas información privada.",
    "Un espace public de discussion ; les messages sont stockés sur le serveur, ne partage donc pas d’informations privées.",
    "Ein öffentlicher Diskussionsbereich; Nachrichten werden auf dem Server gespeichert. Teile keine privaten Informationen.",
    "公开讨论空间；消息会保存在服务器上，请勿分享私人信息。"
  ],
  "اتاق‌ها و گروه‌های بازی": [
    "Game rooms and groups",
    "Salas y grupos de juegos",
    "Salons et groupes de jeu",
    "Spielräume und Gruppen",
    "游戏房间和群组"
  ],
  "وارد اتاق موردعلاقه‌ات شو یا گروه جدید بساز.": [
    "Join your favorite room or create a new group.",
    "Entra en tu sala favorita o crea un grupo nuevo.",
    "Rejoins ton salon préféré ou crée un nouveau groupe.",
    "Tritt deinem Lieblingsraum bei oder erstelle eine neue Gruppe.",
    "加入喜欢的房间或创建新群组。"
  ],
  "یک اتاق انتخاب کن": [
    "Choose a room",
    "Elige una sala",
    "Choisis un salon",
    "Wähle einen Raum",
    "选择一个房间"
  ],
  "پیام‌های اتاق اینجا نمایش داده می‌شوند.": [
    "Room messages will appear here.",
    "Los mensajes de la sala aparecerán aquí.",
    "Les messages du salon apparaîtront ici.",
    "Raumnachrichten werden hier angezeigt.",
    "房间消息会显示在这里。"
  ],
  "ساخت گروه بازی جدید": [
    "Create a new gaming group",
    "Crear un nuevo grupo de juego",
    "Créer un nouveau groupe de jeu",
    "Neue Spielgruppe erstellen",
    "创建新的游戏群组"
  ],
  "نام گروه": [
    "Group name",
    "Nombre del grupo",
    "Nom du groupe",
    "Gruppenname",
    "群组名称"
  ],
  "توضیح کوتاه": [
    "Short description",
    "Descripción breve",
    "Brève description",
    "Kurzbeschreibung",
    "简短说明"
  ],
  "ساخت گروه از ۱۰۰ XP باز می‌شود.": [
    "Group creation unlocks at 100 XP.",
    "La creación de grupos se desbloquea con 100 XP.",
    "La création de groupe se débloque à 100 XP.",
    "Das Erstellen von Gruppen wird ab 100 XP freigeschaltet.",
    "达到 100 XP 后即可创建群组。"
  ]
  ,"از کجا شروع کنیم؟":["Where should we start?","¿Por dónde empezamos?","Par où commencer ?","Wo fangen wir an?","从哪里开始？"]
  ,"انجمن بازیکنان":["Player community","Comunidad de jugadores","Communauté de joueurs","Spieler-Community","玩家社区"]
  ,"گفت‌وگو و اشتراک تجربه":["Chat and share experiences","Chatea y comparte experiencias","Discutez et partagez vos expériences","Diskutiere und teile Erfahrungen","交流并分享体验"]
  ,"پیام‌های خصوصی":["Private messages","Mensajes privados","Messages privés","Private Nachrichten","私信"]
  ,"ارتباط مستقیم با کاربران":["Connect directly with users","Conecta directamente con usuarios","Communiquez directement avec les utilisateurs","Direkt mit Nutzern kommunizieren","与用户直接联系"]
  ,"دستاوردها و امکانات":["Achievements and features","Logros y funciones","Succès et fonctionnalités","Erfolge und Funktionen","成就与功能"]
  ,"پیشرفت و قابلیت‌های تازه":["Progress and new features","Progreso y nuevas funciones","Progression et nouvelles fonctionnalités","Fortschritt und neue Funktionen","进度与新功能"]
  ,"مأموریت‌ها و رتبه‌بندی":["Missions and leaderboard","Misiones y clasificación","Missions et classement","Missionen und Rangliste","任务与排行榜"]
  ,"پروفایل من":["My profile","Mi perfil","Mon profil","Mein Profil","我的个人资料"]
  ,"حساب و فعالیت‌های شخصی":["Account and personal activity","Cuenta y actividad personal","Compte et activité personnelle","Konto und persönliche Aktivitäten","账户与个人活动"]
  ,"دسترسی به موارد ذخیره‌شده":["Access saved items","Accede a los elementos guardados","Accéder aux éléments enregistrés","Auf gespeicherte Elemente zugreifen","访问已保存项目"]
  ,"بات همیار":["PlayVault Assistant","Asistente de PlayVault","Assistant PlayVault","PlayVault-Assistent","PlayVault 助手"]
  ,"گفت‌وگو و راهنمایی هوشمند PlayVault":["Smart PlayVault chat and guidance","Chat y ayuda inteligente de PlayVault","Discussion et conseils intelligents PlayVault","Intelligenter PlayVault-Chat und Hilfe","PlayVault 智能对话与指导"]
  ,"سازنده هوشمند":["Smart builder","Creador inteligente","Créateur intelligent","Intelligenter Builder","智能构建器"]
  ,"درباره PlayVault":["About PlayVault","Acerca de PlayVault","À propos de PlayVault","Über PlayVault","关于 PlayVault"]
  ,"اطلاعات و معرفی پروژه":["Project information and overview","Información y presentación del proyecto","Informations et présentation du projet","Projektinformationen und Überblick","项目信息与介绍"]
  ,"ورود یا خروج از حساب کاربری":["Sign in or out of your account","Inicia o cierra sesión","Connectez-vous ou déconnectez-vous","An- oder abmelden","登录或退出账户"]
  ,"زبان سایت":["Site language","Idioma del sitio","Langue du site","Website-Sprache","网站语言"]
  ,"انتخاب زبان نمایش PlayVault":["Choose the PlayVault display language","Elige el idioma de PlayVault","Choisissez la langue d’affichage de PlayVault","Wähle die Anzeigesprache von PlayVault","选择 PlayVault 显示语言"]
  ,"دانلود اپلیکیشن PlayVault":["Download the PlayVault app","Descargar la aplicación PlayVault","Télécharger l’application PlayVault","PlayVault-App herunterladen","下载 PlayVault 应用"]
  ,"نسخه مناسب دستگاهت را انتخاب کن.":["Choose the version for your device.","Elige la versión para tu dispositivo.","Choisissez la version adaptée à votre appareil.","Wähle die Version für dein Gerät.","选择适合你设备的版本。"]
  ,"فعلاً فقط نسخه اندروید از این بخش قابل دریافت است؛ نسخه‌های iOS و Windows به‌زودی.":["Only the Android version is available here; iOS and Windows are coming soon.","Aquí solo está disponible Android; iOS y Windows llegarán pronto.","Seule la version Android est disponible ici ; iOS et Windows arrivent bientôt.","Hier ist nur Android verfügbar; iOS und Windows folgen bald.","此处目前仅提供 Android 版本；iOS 和 Windows 即将推出。"]
  ,"آماده‌ای وارد بازی شوی؟":["Ready to jump into the game?","¿Listo para entrar al juego?","Prêt à entrer dans le jeu ?","Bereit, ins Spiel einzusteigen?","准备好进入游戏了吗？"]
  ,"شروع کن":["Get started","Comenzar","Commencer","Loslegen","开始"]
  ,"کانال رسمی PlayVault را در پیام‌رسان دلخواهت دنبال کن.":["Follow the official PlayVault channel on your preferred messenger.","Sigue el canal oficial de PlayVault en tu mensajero favorito.","Suivez la chaîne officielle PlayVault sur votre messagerie préférée.","Folge dem offiziellen PlayVault-Kanal in deinem bevorzugten Messenger.","在你喜欢的即时通讯应用中关注 PlayVault 官方频道。"]
  ,"راه‌های ارتباطی PlayVault":["PlayVault contact channels","Canales de contacto de PlayVault","Moyens de contact PlayVault","PlayVault-Kontaktmöglichkeiten","PlayVault 联系方式"]

  ,"خانه":["Home","Inicio","Accueil","Startseite","首页"]
  ,"کتابخانه بازی‌ها":["Game library","Biblioteca de juegos","Bibliothèque de jeux","Spielebibliothek","游戏库"]
  ,"گفت‌وگوهای خصوصی":["Private messages","Mensajes privados","Messages privés","Private Nachrichten","私信"]
  ,"گفتگوهای خصوصی":["Private messages","Mensajes privados","Messages privés","Private Nachrichten","私信"]
  ,"گفت‌وگوهای گروهی":["Group chats","Chats grupales","Discussions de groupe","Gruppenchats","群聊"]
  ,"کانال‌ها":["Channels","Canales","Chaînes","Kanäle","频道"]
  ,"گروه‌ها":["Groups","Grupos","Groupes","Gruppen","群组"]
  ,"ارسال پیام":["Send message","Enviar mensaje","Envoyer un message","Nachricht senden","发送消息"]
  ,"پیام خود را بنویس…":["Write your message…","Escribe tu mensaje…","Écris ton message…","Schreibe deine Nachricht…","输入消息…"]
  ,"ارسال":["Send","Enviar","Envoyer","Senden","发送"]
  ,"جست‌وجو":["Search","Buscar","Rechercher","Suchen","搜索"]
  ,"جستجو":["Search","Buscar","Rechercher","Suchen","搜索"]
  ,"نام نمایشی":["Display name","Nombre visible","Nom affiché","Anzeigename","显示名称"]
  ,"نام کاربری":["Username","Nombre de usuario","Nom d’utilisateur","Benutzername","用户名"]
  ,"ذخیره تغییرات":["Save changes","Guardar cambios","Enregistrer les modifications","Änderungen speichern","保存更改"]
  ,"ویرایش پروفایل":["Edit profile","Editar perfil","Modifier le profil","Profil bearbeiten","编辑资料"]
  ,"تنظیمات":["Settings","Configuración","Paramètres","Einstellungen","设置"]
  ,"دستاوردها":["Achievements","Logros","Succès","Erfolge","成就"]
  ,"مأموریت‌ها":["Missions","Misiones","Missions","Missionen","任务"]
  ,"خروج از حساب":["Sign out","Cerrar sesión","Se déconnecter","Abmelden","退出登录"]
  ,"ورود به حساب":["Sign in","Iniciar sesión","Se connecter","Anmelden","登录"]
  ,"ثبت‌نام":["Sign up","Registrarse","S’inscrire","Registrieren","注册"]
  ,"به‌روزرسانی":["Update","Actualizar","Mettre à jour","Aktualisieren","更新"]
  ,"نسخه اندروید":["Android version","Versión de Android","Version Android","Android-Version","Android 版本"]
  ,"نسخه ویندوز":["Windows version","Versión de Windows","Version Windows","Windows-Version","Windows 版本"]
  ,"به‌زودی":["Coming soon","Próximamente","Bientôt disponible","Demnächst","即将推出"]
  ,"مدیر":["Admin","Administrador","Administrateur","Administrator","管理员"]
  ,"مالک":["Owner","Propietario","Propriétaire","Eigentümer","所有者"]
  ,"وضعیت آنلاین":["Online status","Estado en línea","Statut en ligne","Online-Status","在线状态"]
  ,"کاربران آنلاین":["Online users","Usuarios en línea","Utilisateurs en ligne","Online-Nutzer","在线用户"]
  ,"مسدودی":["Restrictions","Restricciones","Restrictions","Sperren","限制"]
  ,"دریافت فایل":["Download file","Descargar archivo","Télécharger le fichier","Datei herunterladen","下载文件"]
  ,"آپلود فایل":["Upload file","Subir archivo","Importer un fichier","Datei hochladen","上传文件"]
  ,"پیوست":["Attachment","Adjunto","Pièce jointe","Anhang","附件"]
  ,"پاسخ":["Reply","Responder","Répondre","Antworten","回复"]
  ,"لغو":["Cancel","Cancelar","Annuler","Abbrechen","取消"]
  ,"بستن":["Close","Cerrar","Fermer","Schließen","关闭"]
  ,"بازگشت":["Back","Volver","Retour","Zurück","返回"]
  ,"تأیید":["Confirm","Confirmar","Confirmer","Bestätigen","确认"]
  ,"حذف":["Delete","Eliminar","Supprimer","Löschen","删除"]
  ,"گزارش":["Report","Informar","Signaler","Melden","举报"]
  ,"پیشنهاد":["Suggestion","Sugerencia","Suggestion","Vorschlag","建议"]
  ,"پشتیبانی":["Support","Soporte","Assistance","Support","支持"]
  ,"خطا":["Error","Error","Erreur","Fehler","错误"]
  ,"ارتباط با سرور برقرار نشد":["Could not connect to the server","No se pudo conectar con el servidor","Connexion au serveur impossible","Verbindung zum Server fehlgeschlagen","无法连接服务器"]
  ,"این بخش فعلاً در دسترس نیست":["This section is currently unavailable","Esta sección no está disponible actualmente","Cette section est actuellement indisponible","Dieser Bereich ist derzeit nicht verfügbar","此部分暂时不可用"]
  ,"صفحه اصلی":["Home page","Página principal","Page d’accueil","Startseite","主页"]
  ,"مشاهده همه":["View all","Ver todo","Tout voir","Alle anzeigen","查看全部"]
  ,"درباره ما":["About us","Acerca de nosotros","À propos de nous","Über uns","关于我们"]
  ,"راه‌های ارتباطی":["Contact channels","Canales de contacto","Moyens de contact","Kontaktmöglichkeiten","联系方式"]
  ,"زبان برنامه":["App language","Idioma de la aplicación","Langue de l’application","App-Sprache","应用语言"]
  ,"زبان دستگاه":["Device language","Idioma del dispositivo","Langue de l’appareil","Gerätesprache","设备语言"]
  ,"انتخاب زبان":["Choose language","Elegir idioma","Choisir la langue","Sprache wählen","选择语言"]
  ,"نسخه ویندوز هنوز منتشر نشده است":["The Windows version has not been released yet","La versión de Windows aún no se ha publicado","La version Windows n’est pas encore publiée","Die Windows-Version wurde noch nicht veröffentlicht","Windows 版本尚未发布"]
  ,"نسخه iOS هنوز منتشر نشده است":["The iOS version has not been released yet","La versión de iOS aún no se ha publicado","La version iOS n’est pas encore publiée","Die iOS-Version wurde noch nicht veröffentlicht","iOS 版本尚未发布"]
  ,"در انتظار اطلاعات انتشار تأییدشده":["Waiting for verified release metadata","Esperando metadatos de lanzamiento verificados","En attente des métadonnées de publication vérifiées","Warte auf verifizierte Release-Metadaten","正在等待已验证的发布信息"]
  ,"Android · بررسی نسخه…":["Android · checking version…","Android · comprobando versión…","Android · vérification de la version…","Android · Versionsprüfung…","Android · 正在检查版本…"]
  ,"Android · checking version…":["Android · checking version…","Android · comprobando versión…","Android · vérification de la version…","Android · Versionsprüfung…","Android · 正在检查版本…"]
  ,"Waiting for verified release metadata":["Waiting for verified release metadata","Esperando metadatos de lanzamiento verificados","En attente des métadonnées de publication vérifiées","Warte auf verifizierte Release-Metadaten","正在等待已验证的发布信息"]

});
Object.assign(rows,{"اتصال سرور آماده نیست.":["Server connection is not ready.","La conexión con el servidor no está lista.","La connexion au serveur n’est pas prête.","Die Serververbindung ist nicht bereit.","服务器连接尚未就绪。"],"برای استفاده از گروه‌ها وارد حساب شو.":["Sign in to use groups.","Inicia sesión para usar los grupos.","Connectez-vous pour utiliser les groupes.","Melde dich an, um Gruppen zu nutzen.","登录后才能使用群组。"],"برای شروع یک گروه انتخاب کن.":["Choose a group to get started.","Elige un grupo para comenzar.","Choisissez un groupe pour commencer.","Wähle eine Gruppe aus, um zu beginnen.","选择一个群组以开始。"],"گروهی پیدا نشد.":["No groups found.","No se encontraron grupos.","Aucun groupe trouvé.","Keine Gruppen gefunden.","未找到群组。"],"بارگذاری پیام‌های قدیمی‌تر ناموفق بود.":["Could not load older messages.","No se pudieron cargar los mensajes anteriores.","Impossible de charger les anciens messages.","Ältere Nachrichten konnten nicht geladen werden.","无法加载较早的消息。"],"مالک گروه":["Group owner","Propietario del grupo","Propriétaire du groupe","Gruppeninhaber","群主"],"عضو گروه":["Group member","Miembro del grupo","Membre du groupe","Gruppenmitglied","群成员"],"به گروه پیوستی.":["You joined the group.","Te uniste al grupo.","Vous avez rejoint le groupe.","Du bist der Gruppe beigetreten.","你已加入群组。"],"کد دعوت (فقط همین بار نمایش داده می‌شود):":["Invite code (shown only once):","Código de invitación (solo se muestra una vez):","Code d’invitation (affiché une seule fois) :","Einladungscode (wird nur einmal angezeigt):","邀请码（仅显示一次）："],"کپی شد":["Copied","Copiado","Copié","Kopiert","已复制"],"این پیام حذف شود؟":["Delete this message?","¿Eliminar este mensaje?","Supprimer ce message ?","Diese Nachricht löschen?","删除这条消息？"],"پیام حذف شد.":["Message deleted.","Mensaje eliminado.","Message supprimé.","Nachricht gelöscht.","消息已删除。"],"از این گروه خارج شوی؟":["Leave this group?","¿Salir de este grupo?","Quitter ce groupe ?","Diese Gruppe verlassen?","退出此群组？"],"از گروه خارج شدی.":["You left the group.","Saliste del grupo.","Vous avez quitté le groupe.","Du hast die Gruppe verlassen.","你已退出群组。"],"عملیات انجام نشد.":["The action could not be completed.","No se pudo completar la acción.","L’action n’a pas pu être effectuée.","Die Aktion konnte nicht abgeschlossen werden.","操作未能完成。"],"گروه ساخته شد.":["Group created.","Grupo creado.","Groupe créé.","Gruppe erstellt.","群组已创建。"],"با دعوت‌نامه به گروه پیوستی.":["You joined using the invitation.","Te uniste con la invitación.","Vous avez rejoint le groupe avec l’invitation.","Du bist der Gruppe über die Einladung beigetreten.","你已通过邀请加入群组。"],"گروهی انتخاب نشده است.":["No group selected.","No se ha seleccionado ningún grupo.","Aucun groupe sélectionné.","Keine Gruppe ausgewählt.","未选择群组。"],"پیام ارسال شد؛ پیوست پس از اسکن نمایش داده می‌شود.":["Message sent; the attachment will appear after scanning.","Mensaje enviado; el archivo adjunto aparecerá después del análisis.","Message envoyé ; la pièce jointe apparaîtra après analyse.","Nachricht gesendet; der Anhang erscheint nach der Prüfung.","消息已发送；附件将在扫描后显示。"],"ثبت اطلاعات ناموفق بود.":["Could not save the information.","No se pudo guardar la información.","Impossible d’enregistrer les informations.","Informationen konnten nicht gespeichert werden.","信息保存失败。"],"برای دیدن گروه‌ها وارد حساب شو.":["Sign in to view groups.","Inicia sesión para ver los grupos.","Connectez-vous pour voir les groupes.","Melde dich an, um Gruppen zu sehen.","登录后查看群组。"],"شروع گفت‌وگوی جدید":["Start a new conversation","Iniciar una conversación nueva","Démarrer une nouvelle conversation","Neues Gespräch beginnen","开始新对话"],"در حال دریافت کاربران…":["Loading users…","Cargando usuarios…","Chargement des utilisateurs…","Benutzer werden geladen…","正在加载用户…"],"برای دیدن بازیکنان وارد حساب شو.":["Sign in to see players.","Inicia sesión para ver jugadores.","Connectez-vous pour voir les joueurs.","Melde dich an, um Spieler zu sehen.","登录后查看玩家。"],"فعلاً بازیکن دیگری برای نمایش وجود ندارد.":["No other players to show right now.","No hay otros jugadores para mostrar por ahora.","Aucun autre joueur à afficher pour le moment.","Derzeit gibt es keine weiteren Spieler.","目前没有其他玩家可显示。"],"در حال دریافت پیام‌ها…":["Loading messages…","Cargando mensajes…","Chargement des messages…","Nachrichten werden geladen…","正在加载消息…"],"هنوز پیامی در این گفت‌وگو نیست. اولین پیام را بفرست 👋":["There are no messages yet. Send the first one 👋","Aún no hay mensajes. Envía el primero 👋","Aucun message pour le moment. Envoyez le premier 👋","Noch keine Nachrichten. Sende die erste 👋","目前还没有消息。发送第一条吧 👋"],"همهٔ پیام‌های موجود نمایش داده شدند.":["All available messages are displayed.","Se muestran todos los mensajes disponibles.","Tous les messages disponibles sont affichés.","Alle verfügbaren Nachrichten werden angezeigt.","已显示所有可用消息。"],"گفت‌وگو بارگذاری شد.":["Conversation loaded.","Conversación cargada.","Conversation chargée.","Gespräch geladen.","对话已加载。"],"شناسهٔ کاربر معتبر نیست.":["Invalid user ID.","ID de usuario no válido.","Identifiant utilisateur invalide.","Ungültige Benutzer-ID.","用户 ID 无效。"],"اتصال امن پیام‌رسان آماده نیست؛ صفحه را تازه‌سازی کن.":["Secure messenger connection is unavailable; refresh the page.","La conexión segura del mensajero no está disponible; actualiza la página.","La connexion sécurisée de la messagerie est indisponible ; actualisez la page.","Die sichere Messenger-Verbindung ist nicht verfügbar; lade die Seite neu.","安全消息服务连接不可用；请刷新页面。"],"ابتدا وارد حساب شو.":["Sign in first.","Inicia sesión primero.","Connectez-vous d’abord.","Melde dich zuerst an.","请先登录。"],"نمی‌توانی با حساب خودت گفتگو باز کنی.":["You cannot start a conversation with yourself.","No puedes iniciar una conversación contigo mismo.","Vous ne pouvez pas démarrer une conversation avec vous-même.","Du kannst keinen Chat mit dir selbst starten.","不能与自己发起对话。"],"در حال بازکردن گفت‌وگو…":["Opening conversation…","Abriendo conversación…","Ouverture de la conversation…","Gespräch wird geöffnet…","正在打开对话…"],"این کاربر تو را مسدود کرده است.":["This user has blocked you.","Este usuario te ha bloqueado.","Cet utilisateur vous a bloqué.","Dieser Benutzer hat dich blockiert.","该用户已屏蔽你。"],"برای ارسال پیام ابتدا مسدودیت را بردار.":["Remove the block before sending a message.","Quita el bloqueo antes de enviar un mensaje.","Retirez le blocage avant d’envoyer un message.","Hebe die Blockierung auf, bevor du eine Nachricht sendest.","发送消息前请先解除屏蔽。"],"رفع مسدودیت":["Unblock","Desbloquear","Débloquer","Blockierung aufheben","取消屏蔽"],"پیام‌ها دریافت نشدند.":["Messages could not be retrieved.","No se pudieron recibir los mensajes.","Impossible de récupérer les messages.","Nachrichten konnten nicht abgerufen werden.","无法获取消息。"],"گفت‌وگو آماده است.":["Conversation is ready.","La conversación está lista.","La conversation est prête.","Das Gespräch ist bereit.","对话已准备就绪。"],"خنده":["Laugh","Risa","Rire","Lachen","笑"],"سلام":["Hello","Hola","Bonjour","Hallo","你好"],"تبریک":["Congrats","Felicidades","Félicitations","Glückwunsch","祝贺"],"بازی":["Game","Juego","Jeu","Spiel","游戏"],"واکنش":["Reaction","Reacción","Réaction","Reaktion","回应"],"گربه":["Cat","Gato","Chat","Katze","猫"],"آفرین":["Well done","Bien hecho","Bravo","Gut gemacht","做得好"],"تعجب":["Surprise","Sorpresa","Surprise","Überraschung","惊讶"],"استیکر":["Sticker","Pegatina","Autocollant","Sticker","贴纸"],"حداقل دو نویسه وارد کن.":["Enter at least two characters.","Introduce al menos dos caracteres.","Saisissez au moins deux caractères.","Gib mindestens zwei Zeichen ein.","请输入至少两个字符。"],"در حال دریافت GIFها…":["Loading GIFs…","Cargando GIF…","Chargement des GIF…","GIFs werden geladen…","正在加载 GIF…"],"کلید امن GIPHY در تنظیمات سرور ثبت نشده است.":["The secure GIPHY key is not configured on the server.","La clave segura de GIPHY no está configurada en el servidor.","La clé GIPHY sécurisée n’est pas configurée sur le serveur.","Der sichere GIPHY-Schlüssel ist auf dem Server nicht eingerichtet.","服务器尚未配置安全的 GIPHY 密钥。"],"محدودیت موقت جست‌وجو؛ کمی بعد دوباره تلاش کن.":["Search is temporarily rate-limited; try again shortly.","La búsqueda está limitada temporalmente; inténtalo de nuevo pronto.","La recherche est temporairement limitée ; réessayez bientôt.","Die Suche ist vorübergehend begrenzt; versuche es gleich erneut.","搜索暂时受限；请稍后再试。"],"سرویس GIF موقتاً در دسترس نیست.":["The GIF service is temporarily unavailable.","El servicio de GIF no está disponible temporalmente.","Le service GIF est temporairement indisponible.","Der GIF-Dienst ist vorübergehend nicht verfügbar.","GIF 服务暂时不可用。"],"جست‌وجوی GIF ناموفق بود.":["GIF search failed.","La búsqueda de GIF falló.","La recherche de GIF a échoué.","GIF-Suche fehlgeschlagen.","GIF 搜索失败。"],"برای استفاده از کانال‌ها وارد حساب شو.":["Sign in to use channels.","Inicia sesión para usar los canales.","Connectez-vous pour utiliser les chaînes.","Melde dich an, um Kanäle zu nutzen.","登录后才能使用频道。"],"نوع این فایل پشتیبانی نمی‌شود.":["This file type is not supported.","Este tipo de archivo no es compatible.","Ce type de fichier n’est pas pris en charge.","Dieser Dateityp wird nicht unterstützt.","不支持此文件类型。"],"حجم فایل باید حداکثر ۵۰ مگابایت باشد.":["The file must be 50 MB or smaller.","El archivo debe tener un máximo de 50 MB.","Le fichier doit faire 50 Mo maximum.","Die Datei darf höchstens 50 MB groß sein.","文件大小不得超过 50 MB。"],"همه دسته‌ها":["All categories","Todas las categorías","Toutes les catégories","Alle Kategorien","所有类别"],"خبرها":["News","Noticias","Actualités","Nachrichten","新闻"],"یک کانال انتخاب کن.":["Choose a channel.","Elige un canal.","Choisissez une chaîne.","Wähle einen Kanal aus.","选择一个频道。"],"برای مشاهده پست‌ها یک کانال را انتخاب کن.":["Select a channel to view posts.","Selecciona un canal para ver las publicaciones.","Sélectionnez une chaîne pour voir les publications.","Wähle einen Kanal aus, um Beiträge zu sehen.","选择频道以查看帖子。"],"بازگشت به کانال‌ها":["Back to channels","Volver a los canales","Retour aux chaînes","Zurück zu den Kanälen","返回频道列表"],"نظر فعال":["Comments on","Comentarios activados","Commentaires activés","Kommentare aktiviert","评论已开启"],"نظر غیرفعال":["Comments off","Comentarios desactivados","Commentaires désactivés","Kommentare deaktiviert","评论已关闭"],"واکنش فعال":["Reactions on","Reacciones activadas","Réactions activées","Reaktionen aktiviert","回应已开启"],"واکنش غیرفعال":["Reactions off","Reacciones desactivadas","Réactions désactivées","Réactions désactivées","回应已关闭"],"مدیر کانال":["Channel admin","Administrador del canal","Administrateur de la chaîne","Kanaladministrator","频道管理员"],"＋ دنبال کردن":["＋ Follow","＋ Seguir","＋ Suivre","＋ Folgen","＋ 关注"],"مدیران کانال":["Channel admins","Administradores del canal","Administrateurs de la chaîne","Kanaladministratoren","频道管理员"],"افزودن مدیر":["Add admin","Añadir administrador","Ajouter un administrateur","Administrator hinzufügen","添加管理员"],"لغو مدیریت":["Remove admin","Quitar administrador","Retirer l’administrateur","Administrator entfernen","移除管理员"],"انتشار پست جدید":["Publish a new post","Publicar una nueva publicación","Publier un nouveau post","Neuen Beitrag veröffentlichen","发布新帖子"],"پیوست عکس، GIF، ویدئو یا فایل":["Attach an image, GIF, video, or file","Adjuntar imagen, GIF, vídeo o archivo","Joindre une image, un GIF, une vidéo ou un fichier","Bild, GIF, Video oder Datei anhängen","附加图片、GIF、视频或文件"],"انتشار پست":["Publish post","Publicar publicación","Publier le post","Beitrag veröffentlichen","发布帖子"],"فقط مالک و مدیران کانال امکان انتشار پست دارند.":["Only the channel owner and admins can publish posts.","Solo el propietario y los administradores del canal pueden publicar.","Seuls le propriétaire et les administrateurs peuvent publier.","Nur der Eigentümer und Administratoren können Beiträge veröffentlichen.","只有频道所有者和管理员可以发布帖子。"],"تأیید هویت کانال":["Channel verification","Verificación del canal","Vérification de la chaîne","Kanalverifizierung","频道认证"],"زمان‌بندی انتشار":["Schedule publication","Programar publicación","Planifier la publication","Veröffentlichung planen","安排发布"],"افزودن به صف انتشار":["Add to publishing queue","Añadir a la cola de publicación","Ajouter à la file de publication","Zur Veröffentlichungswarteschlange hinzufügen","加入发布队列"],"ساخت دعوت‌نامه کانال خصوصی":["Create private channel invite","Crear invitación al canal privado","Créer une invitation à la chaîne privée","Einladung für privaten Kanal erstellen","创建私人频道邀请"],"مدیریت گزارش‌ها":["Manage reports","Gestionar informes","Gérer les signalements","Meldungen verwalten","管理举报"],"ساخت نظرسنجی":["Create poll","Crear encuesta","Créer un sondage","Umfrage erstellen","创建投票"],"انتشار نظرسنجی":["Publish poll","Publicar encuesta","Publier le sondage","Umfrage veröffentlichen","发布投票"],"ثبت رأی / تغییر رأی":["Vote / change vote","Votar / cambiar voto","Voter / modifier le vote","Abstimmen / Stimme ändern","投票 / 修改投票"],"در حال دریافت کانال‌ها…":["Loading channels…","Cargando canales…","Chargement des chaînes…","Kanäle werden geladen…","正在加载频道…"],"کانال‌ها بارگذاری شدند.":["Channels loaded.","Canales cargados.","Chaînes chargées.","Kanäle geladen.","频道已加载。"],"بارگذاری کانال‌ها ناموفق بود.":["Could not load channels.","No se pudieron cargar los canales.","Impossible de charger les chaînes.","Kanäle konnten nicht geladen werden.","频道加载失败。"],"کانال‌های بیشتری بارگذاری شدند.":["More channels loaded.","Se cargaron más canales.","D’autres chaînes ont été chargées.","Weitere Kanäle geladen.","已加载更多频道。"],"کانال دیگری وجود ندارد.":["There are no more channels.","No hay más canales.","Il n’y a plus de chaînes.","Es gibt keine weiteren Kanäle.","没有更多频道。"],"بارگذاری صفحه بعد ناموفق بود.":["Could not load the next page.","No se pudo cargar la página siguiente.","Impossible de charger la page suivante.","Die nächste Seite konnte nicht geladen werden.","无法加载下一页。"],"بارگذاری پست‌های قدیمی‌تر ناموفق بود.":["Could not load older posts.","No se pudieron cargar las publicaciones anteriores.","Impossible de charger les anciens posts.","Ältere Beiträge konnten nicht geladen werden.","无法加载较早的帖子。"],"ثبت نظر":["Post comment","Publicar comentario","Publier un commentaire","Kommentar veröffentlichen","发表评论"],"گزارش پست":["Report post","Denunciar publicación","Signaler le post","Beitrag melden","举报帖子"],"در حال بررسی":["Under review","En revisión","En cours d’examen","Wird überprüft","审核中"],"رد گزارش":["Reject report","Rechazar informe","Rejeter le signalement","Meldung ablehnen","驳回举报"],"وضعیت تأیید هویت این کانال تغییر کند؟":["Change this channel's verification status?","¿Cambiar el estado de verificación de este canal?","Modifier le statut de vérification de cette chaîne ?","Den Verifizierungsstatus dieses Kanals ändern?","更改此频道的认证状态？"],"وضعیت تأیید کانال به‌روزرسانی شد.":["Channel verification status updated.","Se actualizó el estado de verificación del canal.","Le statut de vérification de la chaîne a été mis à jour.","Der Verifizierungsstatus des Kanals wurde aktualisiert.","频道认证状态已更新。"],"گزارش بررسی شد.":["Report reviewed.","Informe revisado.","Signalement examiné.","Meldung überprüft.","举报已审核。"],"تنظیم اعلان کانال ذخیره شد.":["Channel notification settings saved.","Se guardó la configuración de notificaciones del canal.","Paramètres de notification de la chaîne enregistrés.","Kan Benachrichtigungseinstellungen gespeichert.","频道通知设置已保存。"],"وضعیت سنجاق پست تغییر کرد.":["Post pin status changed.","Cambió el estado de fijación de la publicación.","Le statut d’épinglage du post a changé.","Anheftstatus des Beitrags geändert.","帖子置顶状态已更改。"],"متن جدید پست را وارد کن:":["Enter the new post text:","Introduce el nuevo texto de la publicación:","Saisissez le nouveau texte du post :","Gib den neuen Beitragstext ein:","输入新帖子内容："],"ابتدا یک گزینه انتخاب کن.":["Choose an option first.","Elige una opción primero.","Choisissez d’abord une option.","Wähle zuerst eine Option aus.","请先选择一个选项。"],"رأی ثبت شد.":["Vote recorded.","Voto registrado.","Vote enregistré.","Stimme erfasst.","投票已记录。"],"این پست حذف شود؟":["Delete this post?","¿Eliminar esta publicación?","Supprimer ce post ?","Diesen Beitrag löschen?","删除此帖子？"],"این نظر حذف شود؟":["Delete this comment?","¿Eliminar este comentario?","Supprimer ce commentaire ?","Diesen Kommentar löschen?","删除此评论？"],"به کانال خصوصی پیوستی.":["You joined the private channel.","Te uniste al canal privado.","Vous avez rejoint la chaîne privée.","Du bist dem privaten Kanal beigetreten.","你已加入私人频道。"],"متنی که خودت می‌خواهی در حافظه حساب ذخیره شود…":["Text you want to save in your account memory…","Texto que quieres guardar en la memoria de tu cuenta…","Texte que vous souhaitez enregistrer dans la mémoire de votre compte…","Text, den du im Kontospeicher speichern möchtest…","你希望保存到账户记忆中的文字…"],"گفتگو در تاریخچهٔ حساب نگه داشته شد.":["Conversation saved in account history.","Conversación guardada en el historial de la cuenta.","Conversation enregistrée dans l’historique du compte.","Gespräch im Kontoverlauf gespeichert.","对话已保存到账户历史记录。"],"پیش‌نویس گفتگو در همین مرورگر ذخیره شد.":["Conversation draft saved in this browser.","Borrador de conversación guardado en este navegador.","Brouillon de conversation enregistré dans ce navigateur.","Gesprächsentwurf in diesem Browser gespeichert.","对话草稿已保存在此浏览器中。"],"گفتگو ذخیره نشد.":["Conversation was not saved.","La conversación no se guardó.","La conversation n’a pas été enregistrée.","Gespräch wurde nicht gespeichert.","对话未保存。"],"ذخیره‌سازی انجام نشد.":["Could not save.","No se pudo guardar.","Enregistrement impossible.","Speichern fehlgeschlagen.","保存失败。"],"هنوز گفتگویی ذخیره نشده است.":["No saved conversations yet.","Aún no hay conversaciones guardadas.","Aucune conversation enregistrée pour le moment.","Noch keine gespeicherten Gespräche.","尚无已保存的对话。"],"وارد حساب PlayVault نیستی. ابتدا از صفحه اصلی وارد شو.":["You are not signed in to PlayVault. Sign in from the home page first.","No has iniciado sesión en PlayVault. Primero inicia sesión desde la página principal.","Vous n’êtes pas connecté à PlayVault. Connectez-vous d’abord depuis l’accueil.","Du bist nicht bei PlayVault angemeldet. Melde dich zuerst auf der Startseite an.","你尚未登录 PlayVault。请先从主页登录。"],"این‌ها فایل‌های کد منبع Expo هستند؛ هنوز APK یا AAB ساخته نشده است.":["These are Expo source files; no APK or AAB has been built yet.","Estos son archivos fuente de Expo; aún no se ha creado ningún APK o AAB.","Ce sont des fichiers source Expo ; aucun APK ou AAB n’a encore été créé.","Dies sind Expo-Quelldateien; es wurde noch keine APK- oder AAB-Datei erstellt.","这些是 Expo 源代码文件；尚未构建 APK 或 AAB。"],"متن پاسخ کپی شد.":["Response text copied.","Texto de respuesta copiado.","Texte de réponse copié.","Antworttext kopiert.","已复制回复文本。"],"بلندخوانی در این مرورگر پشتیبانی نمی‌شود.":["Text-to-speech is not supported in this browser.","Este navegador no admite la lectura en voz alta.","La lecture à voix haute n’est pas prise en charge dans ce navigateur.","Vorlesen wird in diesem Browser nicht unterstützt.","此浏览器不支持语音朗读。"],"درخواست ناموفق بود.":["The request failed.","La solicitud falló.","La requête a échoué.","Die Anfrage ist fehlgeschlagen.","请求失败。"],"پاسخی دریافت نشد.":["No response was received.","No se recibió respuesta.","Aucune réponse n’a été reçue.","Keine Antwort erhalten.","未收到回复。"]});
Object.assign(rows,{"حالت تخصصی همیار":["Assistant specialist mode","Modo especializado del asistente","Mode spécialisé de l’assistant","Spezialmodus des Assistenten","助手专业模式"],"پیشنهاد بازی":["Game suggestions","Sugerencias de juegos","Suggestions de jeux","Spieleempfehlungen","游戏推荐"],"رفع مشکل":["Troubleshooting","Solución de problemas","Dépannage","Fehlerbehebung","故障排除"],"راهنمای PlayVault":["PlayVault guide","Guía de PlayVault","Guide PlayVault","PlayVault-Leitfaden","PlayVault 指南"],"ساخت سایت/اپ: خاموش":["Build site/app: off","Crear sitio/app: desactivado","Créer site/appli : désactivé","Website/App erstellen: aus","创建网站/应用：关闭"],"بررسی قوانین محتوا: خاموش":["Content rules check: off","Revisión de normas de contenido: apagada","Vérification des règles de contenu : désactivée","Inhaltsprüfung: aus","内容规则检查：关闭"],"تحلیل عمیق چندمرحله‌ای":["Multi-step deep analysis","Análisis profundo en varias etapas","Analyse approfondie en plusieurs étapes","Mehrstufige Tiefenanalyse","多阶段深度分析"],"برای استفاده از چت‌بات باید وارد حساب PlayVault شده باشی. نشست ورود سایت در همین مرورگر استفاده می‌شود.":["Sign in to PlayVault to use the chatbot. Your website session in this browser is used.","Inicia sesión en PlayVault para usar el chatbot. Se utiliza la sesión del sitio en este navegador.","Connectez-vous à PlayVault pour utiliser le chatbot. La session du site dans ce navigateur sera utilisée.","Melde dich bei PlayVault an, um den Chatbot zu nutzen. Die Website-Sitzung in diesem Browser wird verwendet.","登录 PlayVault 才能使用聊天机器人。将使用此浏览器中的网站登录会话。"],"هر چیزی درباره PlayVault یا بازی‌ها بپرس…":["Ask anything about PlayVault or games…","Pregunta lo que quieras sobre PlayVault o los juegos…","Posez vos questions sur PlayVault ou les jeux…","Frage alles über PlayVault oder Spiele…","询问有关 PlayVault 或游戏的任何问题…"],"در حال جست‌وجوی وب و بررسی منابع…":["Searching the web and checking sources…","Buscando en la web y revisando fuentes…","Recherche sur le Web et vérification des sources…","Websuche und Quellenprüfung…","正在搜索网络并检查来源…"],"در حال ارزیابی اطلاعات و آماده‌سازی پاسخ…":["Evaluating information and preparing a response…","Evaluando información y preparando una respuesta…","Évaluation des informations et préparation de la réponse…","Informationen werden bewertet und die Antwort vorbereitet…","正在评估信息并准备回复…"],"تغییر سرویس: OpenAI ← Groq":["Provider switch: OpenAI ← Groq","Cambio de proveedor: OpenAI ← Groq","Changement de fournisseur : OpenAI ← Groq","Anbieterwechsel: OpenAI ← Groq","服务切换：OpenAI ← Groq"],"تغییر سرویس: پشتیبان داخلی PlayVault":["Provider switch: PlayVault internal fallback","Cambio de proveedor: respaldo interno de PlayVault","Changement de fournisseur : secours interne PlayVault","Anbieterwechsel: interner PlayVault-Fallback","服务切换：PlayVault 内部备用模式"],"توضیحات":["Description","Descripción","Description","Beschreibung","描述"],"جست‌وجوی گروه‌ها":["Search groups","Buscar grupos","Rechercher des groupes","Gruppen suchen","搜索群组"],"ساخت گروه":["Create group","Crear grupo","Créer un groupe","Gruppe erstellen","创建群组"],"کد دعوت گروه خصوصی":["Private group invitation code","Código de invitación del grupo privado","Code d’invitation du groupe privé","Einladungscode für private Gruppe","私人群组邀请码"],"عضویت در گروه":["Join group","Unirse al grupo","Rejoindre le groupe","Gruppe beitreten","加入群组"],"پیام گروه…":["Group message…","Mensaje del grupo…","Message du groupe…","Gruppennachricht…","群组消息…"],"دسته‌بندی":["Category","Categoría","Catégorie","Kategorie","类别"],"نوع کانال":["Channel type","Tipo de canal","Type de chaîne","Kanaltyp","频道类型"],"نام کانال":["Channel name","Nombre del canal","Nom de la chaîne","Kanalname","频道名称"],"توضیحات کانال":["Channel description","Descripción del canal","Description de la chaîne","Kanalbeschreibung","频道说明"],"عمومی":["Public","Público","Public","Öffentlich","公开"],"خصوصی":["Private","Privado","Privé","Privat","私密"],"پست‌ها":["Posts","Publicaciones","Publications","Beiträge","帖子"],"نظرها":["Comments","Comentarios","Commentaires","Kommentare","评论"],"سنجاق":["Pin","Fijar","Épingler","Anheften","置顶"]});
Object.assign(rows,{"اجازه استفاده از مدل و برند دستگاه":["Allow device model and brand","Permitir el modelo y la marca del dispositivo","Autoriser le modèle et la marque de l’appareil","Gerätemodell und -marke erlauben","允许使用设备型号和品牌"],"مدل، برند و سازنده فقط روی همین دستگاه برای سازگاری نمایش استفاده می‌شوند و به سرور ارسال نمی‌شوند.":["Model, brand, and manufacturer are used only on this device to adapt the layout and are not sent to the server.","El modelo, la marca y el fabricante solo se usan en este dispositivo para adaptar la interfaz y no se envían al servidor.","Le modèle, la marque et le fabricant sont utilisés uniquement sur cet appareil pour adapter l’affichage et ne sont pas envoyés au serveur.","Modell, Marke und Hersteller werden nur auf diesem Gerät zur Layoutanpassung verwendet und nicht an den Server gesendet.","型号、品牌和制造商信息仅在本设备上用于调整界面，不会发送到服务器。"]});

Object.assign(rows,{
"صفحه خانه":["Home page","Página de inicio","Page d’accueil","Startseite","主页"],
"داشبورد شخصی PlayVault":["PlayVault personal dashboard","Panel personal de PlayVault","Tableau de bord personnel PlayVault","Persönliches PlayVault-Dashboard","PlayVault 个人仪表板"],
"کشف بازی‌ها":["Explore games","Explorar juegos","Explorer les jeux","Spiele entdecken","探索游戏"],
"کتابخانه بازی‌ها":["Game library","Biblioteca de juegos","Bibliothèque de jeux","Spielebibliothek","游戏库"],
"فیلترهای هوشمند کتابخانه":["Smart library filters","Filtros inteligentes de la biblioteca","Filtres intelligents de la bibliothèque","Intelligente Bibliotheksfilter","游戏库智能筛选"],
"جست‌وجوی پیشرفته بازی":["Advanced game search","Búsqueda avanzada de juegos","Recherche avancée de jeux","Erweiterte Spielsucht","高级游戏搜索"],
"نام، ژانر، پلتفرم یا توضیحات بازی…":["Game name, genre, platform, or description…","Nombre, género, plataforma o descripción del juego…","Nom, genre, plateforme ou description du jeu…","Spielname, Genre, Plattform oder Beschreibung…","游戏名称、类型、平台或描述…"],
"همه قیمت‌ها":["All prices","Todos los precios","Tous les prix","Alle Preise","所有价格"],
"هر امتیازی":["Any rating","Cualquier valoración","Toute note","Jede Bewertung","任意评分"],
"محبوبیت سرور":["Server popularity","Popularidad en el servidor","Popularité sur le serveur","Serverpopularität","服务器热度"],
"کتابخانه یکپارچه در حال آماده‌سازی است…":["The unified library is being prepared…","La biblioteca unificada se está preparando…","La bibliothèque unifiée est en préparation…","Die einheitliche Bibliothek wird vorbereitet…","统一游戏库正在准备中…"],
"مثلاً گروه Minecraft":["For example, Minecraft group","Por ejemplo, un grupo de Minecraft","Par exemple, un groupe Minecraft","Zum Beispiel eine Minecraft-Gruppe","例如：Minecraft 群组"],
"ساخت گروه از ۱۰۰ XP باز می‌شود.":["Group creation unlocks at 100 XP.","La creación de grupos se desbloquea con 100 XP.","La création de groupes se débloque à 100 XP.","Das Erstellen von Gruppen wird ab 100 XP freigeschaltet.","达到 100 XP 后即可创建群组。"],
"نام نمایشی بازیکن":["Player display name","Nombre visible del jugador","Nom affiché du joueur","Anzeigename des Spielers","玩家显示名称"],
"بارگذاری پیام‌ها":["Load messages","Cargar mensajes","Charger les messages","Nachrichten laden","加载消息"],
"مثلاً: جست‌وجوی بازی در موبایل مشکل دارد":["For example: game search on mobile is not working","Por ejemplo: la búsqueda de juegos en el móvil no funciona","Par exemple : la recherche de jeux sur mobile ne fonctionne pas","Zum Beispiel: Die Spielsuchen auf dem Handy funktioniert nicht","例如：手机端游戏搜索无法正常使用"],
"تحلیل با بات":["Analyze with bot","Analizar con el bot","Analyser avec le bot","Mit Bot analysieren","使用机器人分析"],
"چه چیزی تحلیل می‌شود؟":["What is analyzed?","¿Qué se analiza?","Qu’est-ce qui est analysé ?","Was wird analysiert?","分析哪些内容？"],
"پیش‌نمایش اعلان‌ها":["Notification preview","Vista previa de notificaciones","Aperçu des notifications","Benachrichtigungsvorschau","通知预览"],
"دانلود یا به‌روزرسانی PlayVault برای اندروید":["Download or update PlayVault for Android","Descargar o actualizar PlayVault para Android","Télécharger ou mettre à jour PlayVault pour Android","PlayVault für Android herunterladen oder aktualisieren","下载或更新 Android 版 PlayVault"],
"روش ورود":["Sign-in method","Método de inicio de sesión","Méthode de connexion","Anmeldemethode","登录方式"],
"نامی که دیگران می‌بینند":["The name others see","El nombre que ven los demás","Le nom visible par les autres","Der Name, den andere sehen","其他人看到的名称"],
"برای ورود، رمز فعلی‌ات را وارد کن؛ حداقل ۱۲ کاراکتر فقط برای ثبت‌نام است.":["To sign in, enter your current password; the 12-character minimum applies only to sign-up.","Para iniciar sesión, introduce tu contraseña actual; el mínimo de 12 caracteres solo se aplica al registro.","Pour vous connecter, saisissez votre mot de passe actuel ; les 12 caractères minimum ne s’appliquent qu’à l’inscription.","Gib zum Anmelden dein aktuelles Passwort ein; mindestens 12 Zeichen gelten nur für die Registrierung.","登录时请输入当前密码；12 位字符的最低要求仅适用于注册。"],
"حداقل ۱۲ کاراکتر":["At least 12 characters","Al menos 12 caracteres","Au moins 12 caractères","Mindestens 12 Zeichen","至少 12 个字符"],
"دسترسی مدیر تأیید نشد.":["Admin access was not verified.","No se pudo verificar el acceso de administrador.","L’accès administrateur n’a pas été vérifié.","Der Administratorzugriff wurde nicht bestätigt.","管理员权限验证失败。"],
"فقط مالک اجازه دارد.":["Only the owner is allowed.","Solo el propietario tiene permiso.","Seul le propriétaire est autorisé.","Nur der Eigentümer ist berechtigt.","仅所有者有权限。"],
"فقط مالک اجازه دسترسی به این بخش را دارد.":["Only the owner can access this section.","Solo el propietario puede acceder a esta sección.","Seul le propriétaire peut accéder à cette section.","Nur der Eigentümer darf auf diesen Bereich zugreifen.","只有所有者可以访问此部分。"],
"فقط مالک اجازه مشاهده دارد.":["Only the owner can view this.","Solo el propietario puede verlo.","Seul le propriétaire peut consulter cet élément.","Nur der Eigentümer darf dies ansehen.","仅所有者可以查看。"],
"ابتدا وارد شو.":["Please sign in first.","Inicia sesión primero.","Veuillez d’abord vous connecter.","Bitte melde dich zuerst an.","请先登录。"],
"ابتدا وارد حساب شو.":["Please sign in to your account first.","Primero inicia sesión en tu cuenta.","Connectez-vous d’abord à votre compte.","Melde dich zuerst bei deinem Konto an.","请先登录账户。"],
"ابتدا وارد حساب آنلاین شو.":["Please sign in to your online account first.","Primero inicia sesión en tu cuenta en línea.","Connectez-vous d’abord à votre compte en ligne.","Melde dich zuerst bei deinem Onlinekonto an.","请先登录在线账户。"],
"ابتدا تأیید دومرحله‌ای حساب مالک را کامل کن.":["Complete the owner's two-factor verification first.","Completa primero la verificación en dos pasos del propietario.","Terminez d’abord la vérification en deux étapes du propriétaire.","Schließe zuerst die Zwei-Faktor-Verifizierung des Eigentümers ab.","请先完成所有者的双重验证。"],
"تأیید دومرحله‌ای مالک لازم است.":["Owner two-factor verification is required.","Se requiere la verificación en dos pasos del propietario.","La vérification en deux étapes du propriétaire est requise.","Die Zwei-Faktor-Verifizierung des Eigentümers ist erforderlich.","需要所有者进行双重验证。"],
"ابتدا تأیید امنیتی را کامل کن.":["Complete the security verification first.","Completa primero la verificación de seguridad.","Terminez d’abord la vérification de sécurité.","Schließe zuerst die Sicherheitsüberprüfung ab.","请先完成安全验证。"],
"تأیید مدیر انجام نشد:":["Admin verification failed:","La verificación del administrador falló:","Échec de la vérification administrateur :","Administratorprüfung fehlgeschlagen:","管理员验证失败："],
"اتصال Supabase در دسترس نیست.":["Supabase connection is unavailable.","La conexión de Supabase no está disponible.","La connexion Supabase est indisponible.","Die Supabase-Verbindung ist nicht verfügbar.","Supabase 连接不可用。"],
"اتصال Supabase آماده نیست.":["Supabase connection is not ready.","La conexión de Supabase no está lista.","La connexion Supabase n’est pas prête.","Die Supabase-Verbindung ist nicht bereit.","Supabase 连接尚未就绪。"],
"اتصال سرور آماده نیست.":["Server connection is not ready.","La conexión con el servidor no está lista.","La connexion au serveur n’est pas prête.","Die Serververbindung ist nicht bereit.","服务器连接尚未就绪。"],
"اتصال سرور در دسترس نیست.":["Server connection is unavailable.","La conexión con el servidor no está disponible.","La connexion au serveur est indisponible.","Die Serververbindung ist nicht verfügbar.","服务器连接不可用。"],
"اتصال حساب در دسترس نیست.":["Account connection is unavailable.","La conexión de la cuenta no está disponible.","La connexion au compte est indisponible.","Die Kontoverbindung ist nicht verfügbar.","账户连接不可用。"],
"اتصال آنلاین در دسترس نیست.":["Online connection is unavailable.","La conexión en línea no está disponible.","La connexion en ligne est indisponible.","Die Onlineverbindung ist nicht verfügbar.","在线连接不可用。"],
"اتصال PlayVault در دسترس نیست.":["PlayVault connection is unavailable.","La conexión de PlayVault no está disponible.","La connexion PlayVault est indisponible.","Die PlayVault-Verbindung ist nicht verfügbar.","PlayVault 连接不可用。"],
"اتصال امن به سرور آماده نیست.":["Secure server connection is not ready.","La conexión segura con el servidor no está lista.","La connexion sécurisée au serveur n’est pas prête.","Die sichere Serververbindung ist nicht bereit.","安全服务器连接尚未就绪。"],
"خطای نامشخص":["Unknown error","Error desconocido","Erreur inconnue","Unbekannter Fehler","未知错误"],
"این عملیات انجام نشد؛ دوباره تلاش کن.":["This action could not be completed; try again.","No se pudo completar esta acción; inténtalo de nuevo.","Cette opération n’a pas abouti ; réessayez.","Diese Aktion konnte nicht abgeschlossen werden; versuche es erneut.","操作未能完成，请重试。"],
"کادر پیام در دسترس نیست.":["Message field is unavailable.","El campo de mensaje no está disponible.","Le champ de message est indisponible.","Das Nachrichtenfeld ist nicht verfügbar.","消息输入框不可用。"],
"ارسال انجام نشد:":["Sending failed:","No se pudo enviar:","Échec de l’envoi :","Senden fehlgeschlagen:","发送失败："],
"گفتگو بارگذاری نشد:":["Could not load conversation:","No se pudo cargar la conversación:","Impossible de charger la conversation :","Unterhaltung konnte nicht geladen werden:","无法加载对话："],
"گفتگو باز نشد:":["Could not open conversation:","No se pudo abrir la conversación:","Impossible d’ouvrir la conversation :","Unterhaltung konnte nicht geöffnet werden:","无法打开对话："],
"گفت‌وگو باز نشد:":["Could not open conversation:","No se pudo abrir la conversación:","Impossible d’ouvrir la conversation :","Unterhaltung konnte nicht geöffnet werden:","无法打开对话："],
"گفتگو انتخاب نشده است.":["No conversation selected.","No se ha seleccionado ninguna conversación.","Aucune conversation sélectionnée.","Keine Unterhaltung ausgewählt.","未选择对话。"],
"گفتگو بارگذاری شد.":["Conversation loaded.","Conversación cargada.","Conversation chargée.","Unterhaltung geladen.","对话已加载。"],
"هنوز پیامی در این گفتگو نیست.":["There are no messages in this conversation yet.","Todavía no hay mensajes en esta conversación.","Il n’y a pas encore de messages dans cette conversation.","In dieser Unterhaltung gibt es noch keine Nachrichten.","此对话中还没有消息。"],
"هنوز گفتگویی نداری.":["You don't have any conversations yet.","Todavía no tienes conversaciones.","Vous n’avez pas encore de conversations.","Du hast noch keine Unterhaltungen.","你还没有对话。"],
"صندوق ورودی بارگذاری نشد:":["Inbox could not be loaded:","No se pudo cargar la bandeja de entrada:","Impossible de charger la boîte de réception :","Posteingang konnte nicht geladen werden:","无法加载收件箱："],
"پیام ارسال شد.":["Message sent.","Mensaje enviado.","Message envoyé.","Nachricht gesendet.","消息已发送。"],
"سرور ارسال پیام را تأیید نکرد.":["The server did not confirm message delivery.","El servidor no confirmó el envío del mensaje.","Le serveur n’a pas confirmé l’envoi du message.","Der Server hat den Nachrichtenversand nicht bestätigt.","服务器未确认消息发送。"],
"متن یا فایل پیوست انتخاب کن.":["Choose text or attach a file.","Elige un texto o adjunta un archivo.","Saisissez un texte ou joignez un fichier.","Gib Text ein oder füge eine Datei an.","请输入文字或附加文件。"],
"متن پیام حداکثر ۲۰۰۰ نویسه است.":["Messages can contain up to 2,000 characters.","Los mensajes pueden tener hasta 2.000 caracteres.","Les messages peuvent contenir jusqu’à 2 000 caractères.","Nachrichten dürfen bis zu 2.000 Zeichen enthalten.","消息最多可包含 2,000 个字符。"],
"حداکثر ۵ فایل در هر پیام مجاز است.":["Up to 5 files are allowed per message.","Se permiten hasta 5 archivos por mensaje.","Jusqu’à 5 fichiers sont autorisés par message.","Bis zu 5 Dateien pro Nachricht sind erlaubt.","每条消息最多允许附加 5 个文件。"],
"این کاربر تو را مسدود کرده است.":["This user has blocked you.","Este usuario te ha bloqueado.","Cet utilisateur vous a bloqué.","Dieser Nutzer hat dich blockiert.","此用户已屏蔽你。"],
"برای ارسال پیام ابتدا مسدودیت را بردار.":["Unblock this user before sending a message.","Desbloquea a este usuario antes de enviar un mensaje.","Débloquez cet utilisateur avant d’envoyer un message.","Hebe die Blockierung auf, bevor du eine Nachricht sendest.","发送消息前请先解除屏蔽。"],
"مسدودیت برداشته شد.":["Block removed.","Bloqueo eliminado.","Blocage supprimé.","Blockierung aufgehoben.","已解除屏蔽。"],
"وضعیت مسدودسازی نامشخص":["Blocking status is unknown","El estado del bloqueo es desconocido","L’état du blocage est inconnu","Blockierungsstatus unbekannt","屏蔽状态未知"],
"نشست ورود معتبر نیست.":["The sign-in session is invalid.","La sesión de inicio de sesión no es válida.","La session de connexion n’est pas valide.","Die Anmeldesitzung ist ungültig.","登录会话无效。"],
"نشست ورود معتبر نیست؛ دوباره وارد شو.":["Your sign-in session is invalid; please sign in again.","Tu sesión no es válida; vuelve a iniciar sesión.","Votre session n’est pas valide ; reconnectez-vous.","Deine Sitzung ist ungültig; bitte melde dich erneut an.","登录会话无效，请重新登录。"],
"نشست ورود منقضی شده است؛ دوباره وارد شو.":["Your sign-in session has expired; please sign in again.","Tu sesión ha caducado; vuelve a iniciar sesión.","Votre session a expiré ; reconnectez-vous.","Deine Sitzung ist abgelaufen; bitte melde dich erneut an.","登录会话已过期，请重新登录。"],
"دسترسی مدیر لغو شد.":["Admin access was revoked.","Se revocó el acceso de administrador.","L’accès administrateur a été révoqué.","Der Administratorzugriff wurde widerrufen.","管理员权限已撤销。"],
"ثبت تصمیم ناموفق بود:":["Could not save the decision:","No se pudo guardar la decisión:","Impossible d’enregistrer la décision :","Die Entscheidung konnte nicht gespeichert werden:","无法保存此决定："],
"به‌روزرسانی وضعیت انجام نشد:":["Status update failed:","No se pudo actualizar el estado:","Échec de la mise à jour du statut :","Statusaktualisierung fehlgeschlagen:","状态更新失败："],
"بارگذاری فهرست ناموفق بود:":["Could not load the list:","No se pudo cargar la lista:","Impossible de charger la liste :","Die Liste konnte nicht geladen werden:","无法加载列表："],
"بارگذاری تصویر ناموفق بود.":["Could not load the image.","No se pudo cargar la imagen.","Impossible de charger l’image.","Das Bild konnte nicht geladen werden.","图片加载失败。"],
"در حال آماده‌سازی تصویر…":["Preparing image…","Preparando imagen…","Préparation de l’image…","Bild wird vorbereitet…","正在准备图片…"],
"نتیجه‌ای پیدا نشد.":["No results found.","No se encontraron resultados.","Aucun résultat trouvé.","Keine Ergebnisse gefunden.","未找到结果。"],
"قیمت نیازمند بررسی فروشگاه":["Price requires store verification","El precio debe comprobarse en la tienda","Le prix doit être vérifié auprès du magasin","Preis muss im Shop überprüft werden","价格需在商店核实"],
"قیمت نیازمند بررسی":["Price needs verification","El precio requiere verificación","Le prix doit être vérifié","Preis muss überprüft werden","价格需要核实"],
"عضویت عادی":["Standard membership","Membresía estándar","Adhésion standard","Standardmitgliedschaft","普通会员"],
"وضعیت حساب: رایگان":["Account status: Free","Estado de la cuenta: Gratis","Statut du compte : Gratuit","Kontostatus: Kostenlos","账户状态：免费"],
"ورود موفق":["Sign-in successful","Inicio de sesión correcto","Connexion réussie","Anmeldung erfolgreich","登录成功"],
"بدون توضیح":["No description","Sin descripción","Aucune description","Keine Beschreibung","暂无说明"],
"ثبت نشده":["Not submitted","No enviado","Non envoyé","Nicht eingereicht","未提交"],
"رد شده":["Rejected","Rechazado","Rejeté","Abgelehnt","已拒绝"],
"تصمیم نامعتبر است.":["Invalid decision.","La decisión no es válida.","Décision invalide.","Ungültige Entscheidung.","决定无效。"],
"بررسی مدیر: تخلفی تأیید نشد.":["Moderator review: no violation confirmed.","Revisión del moderador: no se confirmó ninguna infracción.","Vérification de modération : aucune infraction confirmée.","Moderationsprüfung: kein Verstoß bestätigt.","管理员审核：未确认违规行为。"],
"پروفایل این بازیکن پیدا نشد.":["This player's profile was not found.","No se encontró el perfil de este jugador.","Le profil de ce joueur est introuvable.","Das Profil dieses Spielers wurde nicht gefunden.","未找到该玩家的个人资料。"],
"حسابی پیدا نشد.":["No account found.","No se encontró ninguna cuenta.","Aucun compte trouvé.","Kein Konto gefunden.","未找到账户。"],
"درخواست معتبر نیست.":["Invalid request.","Solicitud no válida.","Requête invalide.","Ungültige Anfrage.","请求无效。"],
"شناسه حساب معتبر نیست.":["Invalid account ID.","El ID de cuenta no es válido.","L’identifiant du compte est invalide.","Ungültige Konto-ID.","账户 ID 无效。"],
"شناسهٔ گفت‌وگو معتبر نیست.":["Invalid conversation ID.","El ID de conversación no es válido.","L’identifiant de conversation est invalide.","Ungültige Unterhaltungs-ID.","对话 ID 无效。"],
"خطای موتور گفتار":["Speech engine error","Error del motor de voz","Erreur du moteur vocal","Fehler der Sprachausgabe","语音引擎错误"],
"ایندکس دانش ناموفق بود.":["Knowledge indexing failed.","Falló la indexación del conocimiento.","Échec de l’indexation des connaissances.","Wissensindexierung fehlgeschlagen.","知识索引失败。"],
"محتوا در دسترس نیست":["Content is unavailable","El contenido no está disponible","Le contenu est indisponible","Inhalt nicht verfügbar","内容不可用"],
"حالت امن غیرفعال است.":["Safe mode is disabled.","El modo seguro está desactivado.","Le mode sécurisé est désactivé.","Der abgesicherte Modus ist deaktiviert.","安全模式已停用。"],
"در حال اسکن…":["Scanning…","Escaneando…","Analyse en cours…","Wird gescannt…","正在扫描…"],
"سرور در دسترس نیست":["Server is unavailable","El servidor no está disponible","Le serveur est indisponible","Server nicht verfügbar","服务器不可用"],
"اینترنت قطع":["Internet disconnected","Sin conexión a Internet","Internet déconnecté","Internetverbindung getrennt","网络已断开"],
"اعلان کامل نشد":["Notification could not be completed","No se pudo completar la notificación","La notification n’a pas pu être terminée","Benachrichtigung konnte nicht abgeschlossen werden","通知未能完成"],
"نمایش بیشتر":["Show more","Mostrar más","Afficher plus","Mehr anzeigen","显示更多"],
"ذخیره‌شده":["Saved","Guardado","Enregistré","Gespeichert","已保存"],
"فعال‌سازی ورود دائمی":["Enable persistent sign-in","Activar el inicio de sesión permanente","Activer la connexion persistante","Dauerhafte Anmeldung aktivieren","启用保持登录"],
"دستگاه جدید":["New device","Dispositivo nuevo","Nouvel appareil","Neues Gerät","新设备"],
"دستگاه دیگر":["Other device","Otro dispositivo","Autre appareil","Anderes Gerät","其他设备"],
"مرورگر نامشخص":["Unknown browser","Navegador desconocido","Navigateur inconnu","Unbekannter Browser","未知浏览器"],
"چند نشست هم‌زمان":["Multiple active sessions","Varias sesiones simultáneas","Plusieurs sessions simultanées","Mehrere gleichzeitige Sitzungen","多个同时登录的会话"],
"تغییر ساختاری پایگاه داده":["Database schema change","Cambio en la estructura de la base de datos","Modification du schéma de la base de données","Änderung der Datenbankstruktur","数据库结构变更"],
"جدول پرچم‌ها و RLS":["Flags and RLS table","Tabla de indicadores y RLS","Table des indicateurs et RLS","Flags- und RLS-Tabelle","标记与 RLS 表"],
"دسترسی امن دستاوردها":["Secure achievements access","Acceso seguro a los logros","Accès sécurisé aux succès","Sicherer Zugriff auf Erfolge","安全成就访问"],
"جست‌وجوهای ذخیره‌شده":["Saved searches","Búsquedas guardadas","Recherches enregistrées","Gespeicherte Suchen","已保存的搜索"],
"هشدار امنیتی":["Security alert","Alerta de seguridad","Alerte de sécurité","Sicherheitswarnung","安全警报"],
"خواندن بازی‌ها":["Read games","Leer juegos","Lire les jeux","Spiele lesen","读取游戏"],
"گفت‌وگوی بازیکن":["Player chat","Chat del jugador","Discussion du joueur","Spieler-Chat","玩家聊天"],
"درخواست خودکار یا خیلی سریع شناسایی شد؛ چند لحظه صبر کن و دوباره تلاش کن.":["An automated or unusually fast request was detected; wait a moment and try again.","Se detectó una solicitud automatizada o demasiado rápida; espera un momento e inténtalo de nuevo.","Une requête automatisée ou trop rapide a été détectée ; patientez un instant puis réessayez.","Eine automatisierte oder ungewöhnlich schnelle Anfrage wurde erkannt; warte kurz und versuche es erneut.","检测到自动化或过快的请求；请稍等片刻再试。"],
"درخواست تحلیل دوباره ثبت شد؛ چند لحظه بعد صف را تازه کن.":["The analysis request was queued again; refresh the queue in a moment.","La solicitud de análisis se volvió a poner en cola; actualiza la cola en unos instantes.","La demande d’analyse a été remise en file d’attente ; actualisez la file dans un instant.","Die Analyseanfrage wurde erneut eingereiht; aktualisiere die Warteschlange gleich noch einmal.","分析请求已重新排队；稍后刷新队列。"],
"تلاش دوباره انجام نشد:":["Retry failed:","El reintento falló:","La nouvelle tentative a échoué :","Erneuter Versuch fehlgeschlagen:","重试失败："],
"تحلیل ناموفق دوباره در صف پردازش قرار بگیرد؟":["Queue the failed analysis again?","¿Volver a poner en cola el análisis fallido?","Remettre l’analyse échouée en file d’attente ?","Fehlgeschlagene Analyse erneut in die Warteschlange stellen?","是否将失败的分析重新加入队列？"],
"این حساب به مدت ۲۴ ساعت محروم شود؟":["Suspend this account for 24 hours?","¿Suspender esta cuenta durante 24 horas?","Suspendre ce compte pendant 24 heures ?","Dieses Konto für 24 Stunden sperren?","是否暂停此账户 24 小时？"],
"نقش بازیکن: فعلاً بازی و بخش‌های سایت در دسترس نیستند. این توقف برای محافظت از کاربران است؛ لازم نیست کاری انجام بدهی و پس از پایان زمان، دسترسی عادی بازمی‌گردد.":["Player role: games and site sections are temporarily unavailable. This pause protects users; no action is needed, and normal access will return when it ends.","Rol de jugador: los juegos y las secciones del sitio no están disponibles temporalmente. Esta pausa protege a los usuarios; no tienes que hacer nada y el acceso normal volverá al finalizar.","Rôle du joueur : les jeux et les sections du site sont temporairement indisponibles. Cette pause protège les utilisateurs ; aucune action n’est nécessaire et l’accès normal reviendra à la fin.","Spielerrolle: Spiele und Website-Bereiche sind vorübergehend nicht verfügbar. Diese Pause schützt die Nutzer; du musst nichts tun, der normale Zugriff wird danach wiederhergestellt.","玩家状态：游戏和网站板块暂时不可用。此暂停是为了保护用户；你无需采取任何操作，结束后将恢复正常访问。"],
"فقط برای اعضای Pro فعال می‌شود":["Available to Pro members only","Disponible solo para miembros Pro","Disponible uniquement pour les membres Pro","Nur für Pro-Mitglieder verfügbar","仅 Pro 会员可用"],
"قفل · Pro":["Locked · Pro","Bloqueado · Pro","Verrouillé · Pro","Gesperrt · Pro","已锁定 · Pro"],
"نسخه ویندوز PlayVault به‌زودی":["PlayVault for Windows — coming soon","PlayVault para Windows — próximamente","PlayVault pour Windows — bientôt disponible","PlayVault für Windows — demnächst verfügbar","PlayVault Windows 版即将推出"],
"باز کردن بات همیار PlayVault":["Open PlayVault assistant bot","Abrir el bot asistente de PlayVault","Ouvrir le bot assistant PlayVault","PlayVault-Assistentenbot öffnen","打开 PlayVault 助手机器人"],
"باز کردن King PlayVault، فقط مالک":["Open King PlayVault — owner only","Abrir King PlayVault — solo propietario","Ouvrir King PlayVault — propriétaire uniquement","King PlayVault öffnen — nur Eigentümer","打开 King PlayVault — 仅限所有者"],
"مرکز کنترل مالک":["Owner control center","Centro de control del propietario","Centre de contrôle du propriétaire","Kontrollzentrum des Eigentümers","所有者控制中心"],
"آمار، کاربران، امنیت، انتشار و ابزارهای اختصاصی":["Statistics, users, security, releases, and exclusive tools","Estadísticas, usuarios, seguridad, publicaciones y herramientas exclusivas","Statistiques, utilisateurs, sécurité, publications et outils exclusifs","Statistiken, Benutzer, Sicherheit, Veröffentlichungen und exklusive Werkzeuge","统计、用户、安全、发布和专属工具"],
"سازنده هوشمند PlayVault — به‌زودی":["PlayVault smart builder — coming soon","Creador inteligente de PlayVault — próximamente","Créateur intelligent PlayVault — bientôt disponible","PlayVault Smart Builder — demnächst verfügbar","PlayVault 智能构建器 — 即将推出"],
"درباره PlayVault":["About PlayVault","Acerca de PlayVault","À propos de PlayVault","Über PlayVault","关于 PlayVault"],
"مدیریت":["Management","Administración","Gestion","Verwaltung","管理"],
"حساب و ورود":["Account and sign-in","Cuenta e inicio de sesión","Compte et connexion","Konto und Anmeldung","账户与登录"],
"بازیکن":["Player","Jugador","Joueur","Spieler","玩家"],
"بازیکنان":["Players","Jugadores","Joueurs","Spieler","玩家"],
"آنلاین":["Online","En línea","En ligne","Online","在线"],
"آفلاین":["Offline","Desconectado","Hors ligne","Offline","离线"],
"روشن":["On","Activado","Activé","Ein","开启"],
"خاموش":["Off","Desactivado","Désactivé","Aus","关闭"],
"فعال":["Active","Activo","Actif","Aktiv","启用"],
"ناموفق":["Failed","Fallido","Échec","Fehlgeschlagen","失败"],
"نامشخص":["Unknown","Desconocido","Inconnu","Unbekannt","未知"],
"رایگان":["Free","Gratis","Gratuit","Kostenlos","免费"],
"انجام شد":["Done","Hecho","Terminé","Erledigt","已完成"],
"در حال بررسی":["Checking","Comprobando","Vérification en cours","Wird geprüft","正在检查"],
"اطلاع":["Notice","Aviso","Information","Hinweis","提示"],
"اخطار":["Warning","Advertencia","Avertissement","Warnung","警告"],
"گزارش مشکل":["Report a problem","Informar de un problema","Signaler un problème","Problem melden","报告问题"],
"پیشنهاد":["Suggestion","Sugerencia","Suggestion","Vorschlag","建议"],
"پیام":["Message","Mensaje","Message","Nachricht","消息"],
"پیوست":["Attachment","Adjunto","Pièce jointe","Anhang","附件"],
"جدید":["New","Nuevo","Nouveau","Neu","新"],
"خصوصی":["Private","Privado","Privé","Privat","私密"],
"عمومی":["Public","Público","Public","Öffentlich","公开"],
"مشاهده":["View","Ver","Voir","Ansehen","查看"],
"واکنش":["Reaction","Reacción","Réaction","Reaktion","回应"],
"احساسات":["Emotions","Emociones","Émotions","Emotionen","表情"],
"دست‌ها":["Hands","Manos","Mains","Hände","手势"],
"قلب‌ها":["Hearts","Corazones","Cœurs","Herzen","爱心"],
"جشن":["Celebration","Celebración","Célébration","Feier","庆祝"],
"نمادها":["Symbols","Símbolos","Symboles","Symbole","符号"],
"ترجمه":["Translate","Traducir","Traduire","Übersetzen","翻译"],
"رفع مسدودیت":["Unblock","Desbloquear","Débloquer","Entsperren","解除屏蔽"],
"بستن":["Close","Cerrar","Fermer","Schließen","关闭"],
"حذف":["Delete","Eliminar","Supprimer","Löschen","删除"],
"گزارش":["Report","Informar","Signaler","Melden","举报"],
"رد":["Reject","Rechazar","Refuser","Ablehnen","拒绝"],
"رد شد":["Rejected","Rechazado","Refusé","Abgelehnt","已拒绝"],
"ثبت نشده":["Not recorded","No registrado","Non enregistré","Nicht erfasst","未记录"],
"ذخیره":["Save","Guardar","Enregistrer","Speichern","保存"],
"مدیر":["Admin","Administrador","Administrateur","Administrator","管理员"],
"مالک":["Owner","Propietario","Propriétaire","Eigentümer","所有者"],
"اندروید":["Android","Android","Android","Android","安卓"],
"کروم":["Chrome","Chrome","Chrome","Chrome","Chrome"],
"فایرفاکس":["Firefox","Firefox","Firefox","Firefox","Firefox"],
"سافاری":["Safari","Safari","Safari","Safari","Safari"],
"اج":["Edge","Edge","Edge","Edge","Edge"],
"شناسه:":["ID:","ID:","ID :","ID:","标识："],
"· نشست‌های فعال:":["· Active sessions:","· Sesiones activas:","· Sessions actives :","· Aktive Sitzungen:","· 活跃会话："],
"جست‌وجو ناموفق بود:":["Search failed:","La búsqueda falló:","Échec de la recherche :","Suche fehlgeschlagen:","搜索失败："],
"گفتگو بارگذاری نشد":["Conversation could not be loaded","No se pudo cargar la conversación","La conversation n’a pas pu être chargée","Unterhaltung konnte nicht geladen werden","对话加载失败"],
"در حال بارگذاری…":["Loading…","Cargando…","Chargement…","Wird geladen…","正在加载…"],
"ارسال":["Send","Enviar","Envoyer","Senden","发送"],
"فایل":["File","Archivo","Fichier","Datei","文件"],
"بازی":["Game","Juego","Jeu","Spiel","游戏"],
"روز.":["day.","día.","jour.","Tag.","天。"],
"آماده":["Ready","Listo","Prêt","Bereit","就绪"],
"فعال‌سازی":["Enable","Activar","Activer","Aktivieren","启用"],
"ثبت":["Submit","Enviar","Envoyer","Absenden","提交"],
"تأیید":["Confirm","Confirmar","Confirmer","Bestätigen","确认"],
"رد شده":["Rejected","Rechazado","Rejeté","Abgelehnt","已拒绝"],
"سبک":["Light","Ligero","Léger","Leicht","轻量"],
"متعادل":["Balanced","Equilibrado","Équilibré","Ausgewogen","均衡"],
"کامل":["Full","Completo","Complet","Vollständig","完整"],
"گزارش نشده":["Not reported","No informado","Non signalé","Nicht gemeldet","未报告"],
"در برنامه اصلاح":["Planned for correction","Previsto para corregir","Prévu pour correction","Zur Korrektur vorgesehen","计划修复"],
"پیام عمومی":["Public message","Mensaje público","Message public","Öffentliche Nachricht","公开消息"],
"تأیید و فعال‌سازی":["Confirm and enable","Confirmar y activar","Confirmer et activer","Bestätigen und aktivieren","确认并启用"],
"در حال دریافت حساب‌ها…":["Loading accounts…","Cargando cuentas…","Chargement des comptes…","Konten werden geladen…","正在获取账户…"],
"تلاش دوباره انجام نشد:":["Retry failed:","El reintento falló:","La nouvelle tentative a échoué :","Erneuter Versuch fehlgeschlagen:","重试失败："],
"تماس لغو شد.":["Call cancelled.","Llamada cancelada.","Appel annulé.","Anruf abgebrochen.","通话已取消。"],
"تماس پایان یافت.":["Call ended.","Llamada finalizada.","Appel terminé.","Anruf beendet.","通话已结束。"],
"پایان ضبط و ارسال":["Finish recording and send","Finalizar grabación y enviar","Terminer l’enregistrement et envoyer","Aufnahme beenden und senden","结束录音并发送"],
"اتصال قطع است؛ انتظار برای ادامه آپلود…":["Connection lost; waiting to resume upload…","Se perdió la conexión; esperando para reanudar la carga…","Connexion perdue ; attente de la reprise du téléversement…","Verbindung unterbrochen; warte auf Fortsetzung des Uploads…","连接已断开；等待恢复上传…"],
"👁️ وضعیت آنلاین: روشن":["👁️ Online status: on","👁️ Estado en línea: activado","👁️ Statut en ligne : activé","👁️ Online-Status: ein","👁️ 在线状态：开启"],
"🙈 وضعیت آنلاین: مخفی":["🙈 Online status: hidden","🙈 Estado en línea: oculto","🙈 Statut en ligne : masqué","🙈 Online-Status: verborgen","🙈 在线状态：隐藏"],
"✓✓ خوانده‌شده":["✓✓ Read","✓✓ Leído","✓✓ Lu","✓✓ Gelesen","✓✓ 已读"],
"✓ ارسال‌شده":["✓ Sent","✓ Enviado","✓ Envoyé","✓ Gesendet","✓ 已发送"],
"مشاهده پیام اصلی":["View original message","Ver mensaje original","Voir le message d’origine","Originalnachricht ansehen","查看原始消息"],
"اولین علاقه‌مندی":["First favorite","Primer favorito","Premier favori","Erster Favorit","第一个收藏"],
"مجموعه‌دار":["Collector","Coleccionista","Collectionneur","Sammler","收藏家"],
"اولین نقد":["First review","Primera reseña","Premier avis","Erste Rezension","首条评论"],
"منتقد فعال":["Active reviewer","Crítico activo","Critique actif","Aktiver Rezensent","活跃评论者"],
"اولین حضور":["First visit","Primera visita","Première visite","Erster Besuch","首次访问"],
"بازیکن وفادار":["Loyal player","Jugador fiel","Joueur fidèle","Treuer Spieler","忠实玩家"],
"کلکسیون ده‌تایی":["Ten-item collection","Colección de diez elementos","Collection de dix éléments","Zehn-Elemente-Sammlung","十件收藏"],
"منتقد حرفه‌ای":["Professional reviewer","Crítico profesional","Critique professionnel","Professioneller Rezensent","专业评论者"],
"افسانه سی‌روزه":["30-day legend","Leyenda de 30 días","Légende des 30 jours","30-Tage-Legende","30 天传奇"],
"افسانه صدروزه":["100-day legend","Leyenda de 100 días","Légende des 100 jours","100-Tage-Legende","100 天传奇"],
"اجتماعی":["Social","Social","Social","Sozial","社交"],
"شبکه‌ساز":["Networker","Conector","Créateur de réseau","Netzwerker","社交达人"],
"هم‌تیمی‌یاب":["Teammate finder","Buscador de compañeros","Recherche de coéquipiers","Teamkameraden-Finder","队友寻找者"],
"عضو پنج گروه":["Member of five groups","Miembro de cinco grupos","Membre de cinq groupes","Mitglied in fünf Gruppen","五个群组成员"],
"سازنده گروه":["Group creator","Creador de grupos","Créateur de groupe","Gruppenersteller","群组创建者"],
"در برنامه":["In app","En la aplicación","Dans l’application","In der App","应用内"],
"گفت‌وگوهای قبلی":["Previous conversations","Conversaciones anteriores","Conversations précédentes","Frühere Unterhaltungen","以前的对话"],
"همه":["All","Todos","Tous","Alle","全部"],
"من":["Me","Yo","Moi","Ich","我"],
"پیام عمومی":["Public message","Mensaje público","Message public","Öffentliche Nachricht","公开消息"],
"به‌روزرسانی":["Update","Actualización","Mise à jour","Aktualisierung","更新"],
"وضعیت":["Status","Estado","Statut","Status","状态"],
"نام":["Name","Nombre","Nom","Name","名称"],
"کاربر":["User","Usuario","Utilisateur","Benutzer","用户"],
"خطا:":["Error:","Error:","Erreur :","Fehler:","错误："],
"اتصال در دسترس نیست":["Connection unavailable","Conexión no disponible","Connexion indisponible","Verbindung nicht verfügbar","连接不可用"],
"در حال بازکردن گفت‌وگو…":["Opening conversation…","Abriendo conversación…","Ouverture de la conversation…","Unterhaltung wird geöffnet…","正在打开对话…"],
"پست جدید":["New post","Nueva publicación","Nouvelle publication","Neuer Beitrag","新帖子"],
"انتشار پست":["Publish post","Publicar publicación","Publier le message","Beitrag veröffentlichen","发布帖子"],
"ارسال پیام":["Send message","Enviar mensaje","Envoyer un message","Nachricht senden","发送消息"],
"ایجاد گروه":["Create group","Crear grupo","Créer un groupe","Gruppe erstellen","创建群组"],
"ایجاد کانال":["Create channel","Crear canal","Créer une chaîne","Kanal erstellen","创建频道"],
"اعضای گروه":["Group members","Miembros del grupo","Membres du groupe","Gruppenmitglieder","群组成员"],
"مدیریت کانال":["Channel management","Administración del canal","Gestion de la chaîne","Kanalverwaltung","频道管理"],
"تنظیمات حساب":["Account settings","Configuración de la cuenta","Paramètres du compte","Kontoeinstellungen","账户设置"],
"مرکز اعلان‌ها":["Notification center","Centro de notificaciones","Centre de notifications","Benachrichtigungscenter","通知中心"],
"زبان PlayVault":["PlayVault language","Idioma de PlayVault","Langue de PlayVault","PlayVault-Sprache","PlayVault 语言"],
"اجازه استفاده از مدل و برند دستگاه":["Allow use of device model and brand","Permitir el uso del modelo y la marca del dispositivo","Autoriser l’utilisation du modèle et de la marque de l’appareil","Nutzung von Gerätemodell und Marke erlauben","允许使用设备型号和品牌"],
"مدل، برند و سازنده فقط روی همین دستگاه برای سازگاری نمایش استفاده می‌شوند و به سرور ارسال نمی‌شوند.":["The model, brand, and manufacturer are used only on this device for display compatibility and are not sent to the server.","El modelo, la marca y el fabricante solo se usan en este dispositivo para adaptar la visualización y no se envían al servidor.","Le modèle, la marque et le fabricant sont utilisés uniquement sur cet appareil pour adapter l’affichage et ne sont pas envoyés au serveur.","Modell, Marke und Hersteller werden nur auf diesem Gerät zur Anzeigeanpassung verwendet und nicht an den Server gesendet.","型号、品牌和制造商仅在此设备上用于显示适配，不会发送到服务器。"]
});


Object.assign(rows,{
"این کاربر تو را مسدود کرده":["This user has blocked you","Este usuario te ha bloqueado","Cet utilisateur vous a bloqué","Dieser Nutzer hat dich blockiert","此用户已屏蔽你"],
"ابتدا یک بازیکن از نتایج جست‌وجو انتخاب کن.":["Select a player from the search results first.","Primero selecciona un jugador de los resultados de búsqueda.","Sélectionnez d’abord un joueur dans les résultats de recherche.","Wähle zuerst einen Spieler aus den Suchergebnissen aus.","请先从搜索结果中选择一位玩家。"],
"بازیابی امن سمت سرور ناموفق بود:":["Secure server-side recovery failed:","Falló la recuperación segura del servidor:","Échec de la récupération sécurisée côté serveur :","Sichere serverseitige Wiederherstellung fehlgeschlagen:","服务器端安全恢复失败："],
"عنوان در کاتالوگ":["Catalog title","Título del catálogo","Titre du catalogue","Katalogtitel","目录标题"],
"شناسه گفتگو پیدا نشد.":["Conversation ID not found.","No se encontró el ID de la conversación.","Identifiant de conversation introuvable.","Unterhaltungs-ID nicht gefunden.","未找到对话 ID。"],
"نشست معتبر نیست.":["Session is invalid.","La sesión no es válida.","La session n’est pas valide.","Sitzung ist ungültig.","会话无效。"],
"گوی‌های نورانی شناور پیرامون دسته بازی":["Glowing orbs floating around the game category","Esferas luminosas flotando alrededor de la categoría de juegos","Orbes lumineux flottant autour de la catégorie de jeux","Leuchtende Kugeln schweben um die Spielkategorie","游戏分类周围漂浮的发光球体"],
"حذف خودکار پیام‌های جدید":["Automatically delete new messages","Eliminar automáticamente los mensajes nuevos","Supprimer automatiquement les nouveaux messages","Neue Nachrichten automatisch löschen","自动删除新消息"],
"جست‌وجو در پیام‌های این گفتگو…":["Search messages in this conversation…","Buscar mensajes en esta conversación…","Rechercher dans cette conversation…","Nachrichten in dieser Unterhaltung suchen…","搜索此对话中的消息…"],
"نوع رسانه":["Media type","Tipo de medio","Type de média","Medientyp","媒体类型"],
"پیش‌نمایش آیکون رسمی PlayVault":["Official PlayVault icon preview","Vista previa del icono oficial de PlayVault","Aperçu de l’icône officielle PlayVault","Vorschau des offiziellen PlayVault-Symbols","PlayVault 官方图标预览"],
"مراحل انتشار آیکون":["Icon publishing steps","Pasos para publicar el icono","Étapes de publication de l’icône","Schritte zur Veröffentlichung des Symbols","图标发布步骤"],
"نام، نام کاربری یا ایمیل":["Name, username, or email","Nombre, nombre de usuario o correo","Nom, nom d’utilisateur ou e-mail","Name, Benutzername oder E-Mail","姓名、用户名或邮箱"],
"از نتایج جستجو انتخاب کن":["Choose from the search results","Elige entre los resultados de búsqueda","Choisissez parmi les résultats de recherche","Wähle aus den Suchergebnissen","从搜索结果中选择"],
"مثلاً جشنواره زمستانی PlayVault":["For example, PlayVault Winter Festival","Por ejemplo, el Festival de Invierno de PlayVault","Par exemple, le Festival d’hiver PlayVault","Zum Beispiel: PlayVault-Winterfestival","例如：PlayVault 冬季节"],
"QR تأیید دومرحله‌ای":["Two-factor verification QR code","Código QR de verificación en dos pasos","Code QR de vérification en deux étapes","QR-Code für die Zwei-Faktor-Verifizierung","双重验证二维码"],
"مأموریت‌ها و رتبه‌بندی بازیکنان":["Player missions and rankings","Misiones y clasificaciones de jugadores","Missions et classements des joueurs","Spielermissionen und Ranglisten","玩家任务与排名"],
"خلاصه خبر":["News summary","Resumen de noticias","Résumé de l’actualité","Nachrichtenübersicht","新闻摘要"],
"سازنده هوشمند PlayVault":["PlayVault smart builder","Creador inteligente de PlayVault","Créateur intelligent PlayVault","PlayVault Smart Builder","PlayVault 智能构建器"],
"پیش‌نمایش ایزوله وب":["Isolated web preview","Vista previa web aislada","Aperçu web isolé","Isolierte Webvorschau","隔离式网页预览"],
"محتوای فایل پروژه":["Project file contents","Contenido del archivo del proyecto","Contenu du fichier du projet","Inhalt der Projektdatei","项目文件内容"],
"پیش‌نمایش بازی":["Game preview","Vista previa del juego","Aperçu du jeu","Spielvorschau","游戏预览"],
"اکتشاف در قلمرویی اسرارآمیز و چالش‌برانگیز.":["Explore a mysterious and challenging realm.","Explora un reino misterioso y desafiante.","Explorez un royaume mystérieux et stimulant.","Erkunde ein geheimnisvolles und herausforderndes Reich.","探索神秘而充满挑战的领域。"],
"نبرد، ساخت‌وساز و رویدادهای آنلاین.":["Combat, building, and online events.","Combate, construcción y eventos en línea.","Combats, construction et événements en ligne.","Kämpfe, Bauen und Online-Events.","战斗、建造与在线活动。"],
"بازی گروهی با رازها و نقش‌های مخفی.":["A group game with secrets and hidden roles.","Un juego grupal con secretos y roles ocultos.","Un jeu de groupe avec des secrets et des rôles cachés.","Ein Gruppenspiel mit Geheimnissen und versteckten Rollen.","带有秘密和隐藏角色的团队游戏。"],
"پلتفرمر دقیق با داستانی احساسی.":["Precision platforming with an emotional story.","Plataformas de precisión con una historia emotiva.","Un jeu de plateforme précis avec une histoire émouvante.","Präzises Plattformspiel mit einer emotionalen Geschichte.","精准平台跳跃与感人故事。"],
"نبرد تیمی سریع با شخصیت‌های متفاوت.":["Fast team battles with diverse characters.","Combates rápidos por equipos con personajes diferentes.","Combats d’équipe rapides avec des personnages variés.","Schnelle Teamkämpfe mit unterschiedlichen Charakteren.","不同角色之间的快速团队对战。"],
"ماجراجویی دریایی، سفر و همکاری با دوستان.":["A sea adventure, exploration, and teamwork with friends.","Aventura marítima, viajes y cooperación con amigos.","Aventure maritime, voyages et coopération entre amis.","Seeabenteuer, Reisen und Zusammenarbeit mit Freunden.","海上冒险、旅行并与朋友合作。"],
"پیاده‌روی، اکتشاف و گفت‌وگو در جزیره‌ای آرام.":["Walking, exploration, and conversation on a peaceful island.","Paseos, exploración y conversaciones en una isla tranquila.","Promenades, exploration et discussions sur une île paisible.","Spaziergänge, Erkundung und Gespräche auf einer friedlichen Insel.","在宁静的岛屿上漫步、探索和交谈。"],
"مسابقه و اکتشاف در چشم‌اندازهای مکزیک.":["Racing and exploration across Mexico's landscapes.","Carreras y exploración por los paisajes de México.","Courses et exploration dans les paysages du Mexique.","Rennen und Erkundung in Mexikos Landschaften.","在墨西哥的风景中竞速与探索。"],
"گشت‌وگذار و مبارزه در شهر نیویورک.":["Exploration and combat in New York City.","Exploración y combate en la ciudad de Nueva York.","Exploration et combats dans la ville de New York.","Erkundung und Kämpfe in New York City.","在纽约市探索与战斗。"],
"ماجراجویی سامورایی در جزیره‌ای زیبا.":["A samurai adventure on a beautiful island.","Una aventura samurái en una hermosa isla.","Une aventure de samouraï sur une île magnifique.","Ein Samurai-Abenteuer auf einer wunderschönen Insel.","在美丽岛屿上的武士冒险。"],
"سفر و اکتشاف در عصر وایکینگ‌ها.":["Travel and exploration in the Viking Age.","Viajes y exploración en la era vikinga.","Voyage et exploration à l’époque des Vikings.","Reisen und Erkundung im Zeitalter der Wikinger.","维京时代的旅行与探索。"],
"بازی چندنفرهٔ تعقیب و فرار.":["A multiplayer game of pursuit and escape.","Un juego multijugador de persecución y escape.","Un jeu multijoueur de poursuite et d’évasion.","Ein Mehrspieler-Spiel mit Verfolgung und Flucht.","多人追逐与逃脱游戏。"],
"نبرد تاکتیکی با ابزارها و تیم‌ها.":["Tactical combat with gadgets and teams.","Combate táctico con dispositivos y equipos.","Combats tactiques avec gadgets et équipes.","Taktische Kämpfe mit Ausrüstung und Teams.","使用装备和团队进行战术战斗。"],
"ماجراجویی معمایی در فضایی وهم‌آلود.":["A puzzle adventure in an eerie atmosphere.","Una aventura de puzles en una atmósfera inquietante.","Une aventure de réflexion dans une atmosphère inquiétante.","Ein Rätselabenteuer in unheimlicher Atmosphäre.","在诡异氛围中的解谜冒险。"],
"بقا، ساخت و رقابت در محیط آنلاین.":["Survival, crafting, and competition online.","Supervivencia, construcción y competición en línea.","Survie, fabrication et compétition en ligne.","Überleben, Bauen und Wettbewerb online.","在线生存、建造与竞技。"],
"اکشن روگ‌لایک با آیتم‌های بسیار زیاد.":["Roguelike action with a huge variety of items.","Acción roguelike con muchísimos objetos.","Action roguelike avec une grande variété d’objets.","Roguelike-Action mit einer großen Auswahl an Gegenständen.","拥有大量道具的 Roguelike 动作游戏。"],
"زندگی آرام و طراحی جزیره.":["Relaxed life and island design.","Vida tranquila y diseño de islas.","Vie paisible et aménagement d’île.","Entspanntes Leben und Inselgestaltung.","悠闲生活与岛屿设计。"],
"اکتشاف و ساخت ابزار در جهان فانتزی.":["Exploration and tool crafting in a fantasy world.","Exploración y creación de herramientas en un mundo fantástico.","Exploration et fabrication d’outils dans un monde fantastique.","Erkundung und Werkzeugherstellung in einer Fantasywelt.","在奇幻世界中探索并制作工具。"],
"از حدود $29.99 (نسخه PC؛ بسته به پلتفرم)":["From about $29.99 (PC edition; varies by platform)","Desde unos 29,99 $ (versión para PC; varía según la plataforma)","À partir d’environ 29,99 $ (version PC ; varie selon la plateforme)","Ab etwa 29,99 $ (PC-Version; je nach Plattform unterschiedlich)","约 29.99 美元起（PC 版；价格因平台而异）"],
"رایگان (نسخه پایه)":["Free (basic edition)","Gratis (versión básica)","Gratuit (édition de base)","Kostenlos (Basisversion)","免费（基础版）"],
"قیمت درج نشده":["Price not listed","Precio no indicado","Prix non indiqué","Preis nicht angegeben","未标明价格"],
"♥ ذخیره‌شده":["♥ Saved","♥ Guardado","♥ Enregistré","♥ Gespeichert","♥ 已收藏"],
"♡ افزودن به علاقه‌مندی":["♡ Add to favorites","♡ Añadir a favoritos","♡ Ajouter aux favoris","♡ Zu Favoriten hinzufügen","♡ 添加到收藏"],
"ورود محلی حذف شده است؛ از حساب آنلاین Supabase استفاده کن.":["Local sign-in has been removed; use your online Supabase account.","Se ha eliminado el inicio de sesión local; usa tu cuenta en línea de Supabase.","La connexion locale a été supprimée ; utilisez votre compte Supabase en ligne.","Die lokale Anmeldung wurde entfernt; verwende dein Online-Supabase-Konto.","本地登录已移除；请使用 Supabase 在线账户。"],
"فروشگاه PC":["PC store","Tienda de PC","Boutique PC","PC-Shop","PC 商店"],
"نظر کوتاه خود را وارد کن.":["Enter your short review.","Escribe tu opinión breve.","Saisissez votre court avis.","Gib deine kurze Bewertung ein.","请输入简短评价。"],
"ویرایش نقد:":["Edit review:","Editar reseña:","Modifier l’avis :","Rezension bearbeiten:","编辑评价："],
"متن نقد خالی نمی‌تواند باشد.":["Review text cannot be empty.","La reseña no puede estar vacía.","Le texte de l’avis ne peut pas être vide.","Der Rezensionstext darf nicht leer sein.","评价内容不能为空。"],
"نقد خودت حذف شود؟":["Delete your review?","¿Eliminar tu reseña?","Supprimer votre avis ?","Deine Rezension löschen?","是否删除你的评价？"],
"بازدید فروشگاه":["Visit store","Visitar tienda","Visiter la boutique","Shop besuchen","访问商店"],
"در تاریخچه ثبت شد. این ثبت، دانلود واقعی فایل نیست.":["Added to history. This does not mean the file was actually downloaded.","Añadido al historial. Esto no significa que el archivo se haya descargado realmente.","Ajouté à l’historique. Cela ne signifie pas que le fichier a réellement été téléchargé.","Im Verlauf gespeichert. Das bedeutet nicht, dass die Datei tatsächlich heruntergeladen wurde.","已记录到历史记录。这并不代表文件已实际下载。"],
"بازدید فروشگاه (دانلود واقعی ثبت نشده)":["Store visit (no actual download recorded)","Visita a la tienda (no se registró ninguna descarga real)","Visite de la boutique (aucun téléchargement réel enregistré)","Shopbesuch (kein tatsächlicher Download erfasst)","访问商店（未记录实际下载）"],
"ثبت قدیمی":["Legacy record","Registro antiguo","Ancien enregistrement","Alter Eintrag","旧记录"],
"اطلاعات فعلی با اطلاعات فایل پشتیبان جایگزین شود؟":["Replace current data with the backup file?","¿Reemplazar los datos actuales con los del archivo de copia de seguridad?","Remplacer les données actuelles par celles du fichier de sauvegarde ?","Aktuelle Daten durch die Sicherungsdatei ersetzen?","是否用备份文件中的数据替换当前数据？"],
"پشتیبان بازیابی شد.":["Backup restored.","Copia de seguridad restaurada.","Sauvegarde restaurée.","Sicherung wiederhergestellt.","备份已恢复。"],
"فایل پشتیبان معتبر نیست یا قابل بازیابی نیست.":["The backup file is invalid or cannot be restored.","El archivo de copia de seguridad no es válido o no se puede restaurar.","Le fichier de sauvegarde est invalide ou ne peut pas être restauré.","Die Sicherungsdatei ist ungültig oder kann nicht wiederhergestellt werden.","备份文件无效或无法恢复。"],
"ساخت مدیر از داخل مرورگر غیرفعال است. نقش مدیر باید مستقیماً و امن در Supabase ثبت شود.":["Creating an admin from the browser is disabled. Admin roles must be assigned securely in Supabase.","La creación de administradores desde el navegador está desactivada. Los roles deben asignarse de forma segura en Supabase.","La création d’un administrateur depuis le navigateur est désactivée. Les rôles doivent être attribués de manière sécurisée dans Supabase.","Das Erstellen eines Administrators im Browser ist deaktiviert. Administratorrollen müssen sicher in Supabase vergeben werden.","已禁用从浏览器创建管理员。管理员角色必须在 Supabase 中安全设置。"],
"مدیر تأییدشده":["Verified admin","Administrador verificado","Administrateur vérifié","Verifizierter Administrator","已验证管理员"],
"عضویت PRO":["PRO membership","Membresía PRO","Adhésion PRO","PRO-Mitgliedschaft","PRO 会员"],
"حساب واردشده":["Signed-in account","Cuenta con sesión iniciada","Compte connecté","Angemeldetes Konto","已登录账户"],
"پروفایل گیمری":["Gamer profile","Perfil de jugador","Profil de joueur","Gaming-Profil","玩家档案"],
"تا راه‌اندازی و آزمون تابع امن سرور غیرفعال است":["Disabled until the secure server function is deployed and tested","Desactivado hasta que la función segura del servidor esté desplegada y probada","Désactivé jusqu’au déploiement et au test de la fonction serveur sécurisée","Deaktiviert, bis die sichere Serverfunktion bereitgestellt und getestet wurde","在安全服务器函数部署并测试前保持禁用"],
"حجم فایل بیشتر از ۱ مگابایت است.":["File size exceeds 1 MB.","El archivo supera 1 MB.","Le fichier dépasse 1 Mo.","Die Datei ist größer als 1 MB.","文件大小超过 1 MB。"],
"حداکثر حجم تصویر ۱ مگابایت است.":["Maximum image size is 1 MB.","El tamaño máximo de imagen es de 1 MB.","La taille maximale de l’image est de 1 Mo.","Die maximale Bildgröße beträgt 1 MB.","图片最大尺寸为 1 MB。"],
"برای تغییر تصویر ابتدا وارد حساب شو.":["Sign in first to change the image.","Inicia sesión primero para cambiar la imagen.","Connectez-vous d’abord pour modifier l’image.","Melde dich zuerst an, um das Bild zu ändern.","请先登录再更换图片。"],
"خواندن فایل ناموفق بود.":["Could not read the file.","No se pudo leer el archivo.","Impossible de lire le fichier.","Datei konnte nicht gelesen werden.","无法读取文件。"],
"این فایل تصویر قابل‌خواندن نیست؛ JPG، PNG یا WebP را امتحان کن.":["This image file cannot be read; try JPG, PNG, or WebP.","No se puede leer esta imagen; prueba con JPG, PNG o WebP.","Cette image ne peut pas être lue ; essayez JPG, PNG ou WebP.","Diese Bilddatei kann nicht gelesen werden; versuche JPG, PNG oder WebP.","无法读取此图片文件；请尝试 JPG、PNG 或 WebP。"],
"مرورگر امکان پردازش تصویر را فراهم نکرد.":["The browser does not support image processing.","El navegador no permite procesar imágenes.","Le navigateur ne prend pas en charge le traitement des images.","Der Browser unterstützt keine Bildverarbeitung.","浏览器不支持图像处理。"],
"فشرده‌سازی تصویر انجام نشد.":["Image compression failed.","No se pudo comprimir la imagen.","La compression de l’image a échoué.","Bildkomprimierung fehlgeschlagen.","图片压缩失败。"],
"تصویر پس از فشرده‌سازی هنوز بزرگ است؛ تصویر ساده‌تر یا کوچک‌تری انتخاب کن.":["The image is still too large after compression; choose a simpler or smaller image.","La imagen sigue siendo demasiado grande tras comprimirla; elige una imagen más sencilla o pequeña.","L’image est encore trop volumineuse après compression ; choisissez une image plus simple ou plus petite.","Das Bild ist nach der Komprimierung noch zu groß; wähle ein einfacheres oder kleineres Bild.","压缩后图片仍然过大；请选择更简单或更小的图片。"],
"ذخیره تصویر ناموفق بود.":["Could not save the image.","No se pudo guardar la imagen.","Impossible d’enregistrer l’image.","Bild konnte nicht gespeichert werden.","图片保存失败。"],
"پروفایل محلی این حساب پیدا نشد؛ یک‌بار خارج شو و دوباره وارد شو.":["The local profile for this account was not found; sign out and sign in again.","No se encontró el perfil local de esta cuenta; cierra sesión y vuelve a entrar.","Le profil local de ce compte est introuvable ; déconnectez-vous puis reconnectez-vous.","Das lokale Profil dieses Kontos wurde nicht gefunden; melde dich ab und wieder an.","未找到此账户的本地档案；请退出后重新登录。"],
"فضای ذخیره‌سازی مرورگر پر شده است؛ چند تصویر یا داده قدیمی را پاک کن.":["Browser storage is full; remove some old images or data.","El almacenamiento del navegador está lleno; elimina algunas imágenes o datos antiguos.","Le stockage du navigateur est plein ; supprimez quelques anciennes images ou données.","Der Browserspeicher ist voll; entferne einige alte Bilder oder Daten.","浏览器存储空间已满；请删除一些旧图片或数据。"],
"تصویر پروفایل ذخیره شد؛ همگام‌سازی آنلاین در صورت اتصال انجام می‌شود.":["Profile image saved; it will sync online when connected.","Imagen de perfil guardada; se sincronizará en línea cuando haya conexión.","Image de profil enregistrée ; elle sera synchronisée en ligne une fois connecté.","Profilbild gespeichert; die Online-Synchronisierung erfolgt bei bestehender Verbindung.","个人资料图片已保存；联网后将进行同步。"],
"حالت Plus برای نمایش انتخاب شده است.":["Plus mode selected for display.","Se ha seleccionado el modo Plus para mostrarlo.","Le mode Plus a été sélectionné pour l’affichage.","Plus-Modus zur Anzeige ausgewählt.","已选择显示 Plus 模式。"],
"حالت معمولی برای نمایش انتخاب شده است.":["Standard mode selected for display.","Se ha seleccionado el modo estándar para mostrarlo.","Le mode standard a été sélectionné pour l’affichage.","Standardmodus zur Anzeige ausgewählt.","已选择显示标准模式。"],
"اشتراک Plus فعال نیست؛ حالت معمولی نمایش داده می‌شود.":["Plus subscription is inactive; standard mode is displayed.","La suscripción Plus no está activa; se muestra el modo estándar.","L’abonnement Plus est inactif ; le mode standard est affiché.","Das Plus-Abonnement ist inaktiv; der Standardmodus wird angezeigt.","Plus 订阅未激活；当前显示标准模式。"],
"برای انتخاب حالت Plus باید اشتراک معتبر و فعال داشته باشی.":["You need a valid, active subscription to select Plus mode.","Necesitas una suscripción válida y activa para elegir el modo Plus.","Un abonnement valide et actif est nécessaire pour choisir le mode Plus.","Du benötigst ein gültiges, aktives Abonnement, um den Plus-Modus auszuwählen.","选择 Plus 模式需要有效且已激活的订阅。"],
"تنظیمات ذخیره شد.":["Settings saved.","Configuración guardada.","Paramètres enregistrés.","Einstellungen gespeichert.","设置已保存。"],
"بارگذاری کامل نشد؛ تلاش دوباره یا بازگشت امن را انتخاب کن.":["Loading did not finish; retry or return safely.","La carga no terminó; vuelve a intentarlo o regresa de forma segura.","Le chargement n’est pas terminé ; réessayez ou revenez en toute sécurité.","Das Laden wurde nicht abgeschlossen; versuche es erneut oder kehre sicher zurück.","加载未完成；请重试或安全返回。"],
"اشتراک PlayVault Plus هنوز برای خرید فعال نشده است. بعد از اتصال درگاه پرداخت معتبر، امکان خرید و فعال‌سازی اضافه می‌شود.":["PlayVault Plus is not yet available for purchase. Purchase and activation will be enabled after a valid payment gateway is connected.","PlayVault Plus aún no está disponible para comprar. La compra y activación se habilitarán cuando se conecte una pasarela de pago válida.","L’abonnement PlayVault Plus n’est pas encore disponible à l’achat. L’achat et l’activation seront possibles après la connexion d’une passerelle de paiement valide.","PlayVault Plus ist noch nicht käuflich. Kauf und Aktivierung werden nach Anbindung eines gültigen Zahlungsanbieters verfügbar.","PlayVault Plus 尚未开放购买。连接有效支付网关后，将启用购买和激活功能。"],
"درخواست انجام نشد. لطفاً کمی بعد دوباره تلاش کن.":["The request could not be completed. Please try again later.","No se pudo completar la solicitud. Inténtalo de nuevo más tarde.","La demande n’a pas abouti. Veuillez réessayer plus tard.","Die Anfrage konnte nicht abgeschlossen werden. Bitte versuche es später erneut.","请求未能完成。请稍后重试。"],
"لینک بازیابی تأیید شد؛ رمز جدیدت را وارد کن.":["Recovery link verified; enter your new password.","Enlace de recuperación verificado; introduce tu nueva contraseña.","Lien de récupération vérifié ; saisissez votre nouveau mot de passe.","Wiederherstellungslink bestätigt; gib dein neues Passwort ein.","恢复链接已验证；请输入新密码。"],
"تأیید امنیتی انجام شد.":["Security verification completed.","Verificación de seguridad completada.","Vérification de sécurité terminée.","Sicherheitsüberprüfung abgeschlossen.","安全验证已完成。"],
"بارگذاری Cloudflare ناموفق بود.":["Cloudflare challenge failed to load.","No se pudo cargar la verificación de Cloudflare.","Échec du chargement du contrôle Cloudflare.","Cloudflare-Prüfung konnte nicht geladen werden.","Cloudflare 验证加载失败。"],
"ابتدا تأیید امنیتی Cloudflare را کامل کن.":["Complete the Cloudflare security check first.","Completa primero la verificación de seguridad de Cloudflare.","Terminez d’abord la vérification de sécurité Cloudflare.","Schließe zuerst die Cloudflare-Sicherheitsprüfung ab.","请先完成 Cloudflare 安全验证。"],
"ادغام حساب‌ها کامل نشد و هیچ حسابی حذف نشد. کمی بعد دوباره تلاش کن.":["Account linking was not completed, and no account was deleted. Try again later.","No se completó la vinculación de cuentas y no se eliminó ninguna cuenta. Inténtalo más tarde.","La fusion des comptes n’a pas abouti et aucun compte n’a été supprimé. Réessayez plus tard.","Die Kontozusammenführung wurde nicht abgeschlossen und kein Konto gelöscht. Versuche es später erneut.","账户合并未完成，且没有删除任何账户。请稍后重试。"],
"برای این ادغام باید داخل حساب مالک PlayVault باشی.":["You must be signed in to the PlayVault owner account for this merge.","Debes iniciar sesión en la cuenta propietaria de PlayVault para realizar esta combinación.","Vous devez être connecté au compte propriétaire de PlayVault pour effectuer cette fusion.","Für diese Zusammenführung musst du beim PlayVault-Eigentümerkonto angemeldet sein.","要执行此合并，你必须登录 PlayVault 所有者账户。"],
"این شماره قبلاً به یک حساب تلگرام دیگر متصل شده است.":["This phone number is already linked to another Telegram account.","Este número ya está vinculado a otra cuenta de Telegram.","Ce numéro est déjà associé à un autre compte Telegram.","Diese Nummer ist bereits mit einem anderen Telegram-Konto verknüpft.","此号码已关联到另一个 Telegram 账户。"],
"درخواست ورود تلگرام ناموفق بود.":["Telegram sign-in request failed.","La solicitud de inicio de sesión de Telegram falló.","La demande de connexion Telegram a échoué.","Die Telegram-Anmeldeanfrage ist fehlgeschlagen.","Telegram 登录请求失败。"],
"برای اتصال تلگرام، ابتدا وارد حساب فعلی PlayVault شو.":["Sign in to your current PlayVault account before linking Telegram.","Inicia sesión en tu cuenta actual de PlayVault antes de vincular Telegram.","Connectez-vous à votre compte PlayVault actuel avant de lier Telegram.","Melde dich zuerst bei deinem aktuellen PlayVault-Konto an, bevor du Telegram verknüpfst.","关联 Telegram 前，请先登录当前 PlayVault 账户。"],
"درخواست ساخته شد. بات را باز کن، مراحل را کامل کن و بعد کد را همین‌جا وارد کن.":["Request created. Open the bot, complete the steps, then enter the code here.","Solicitud creada. Abre el bot, completa los pasos y luego introduce aquí el código.","Demande créée. Ouvrez le bot, suivez les étapes, puis saisissez le code ici.","Anfrage erstellt. Öffne den Bot, schließe die Schritte ab und gib anschließend hier den Code ein.","请求已创建。打开机器人并完成步骤，然后在此输入代码。"],
"اتصال تلگرام":["Telegram connection","Conexión de Telegram","Connexion Telegram","Telegram-Verbindung","Telegram 连接"],
"شروع ورود با تلگرام":["Start Telegram sign-in","Iniciar sesión con Telegram","Démarrer la connexion avec Telegram","Telegram-Anmeldung starten","开始使用 Telegram 登录"],
"کد شش‌رقمی را درست وارد کن.":["Enter the correct six-digit code.","Introduce el código correcto de seis dígitos.","Saisissez le bon code à six chiffres.","Gib den richtigen sechsstelligen Code ein.","请输入正确的六位验证码。"],
"در حال بررسی کد...":["Verifying code...","Verificando el código...","Vérification du code...","Code wird überprüft...","正在验证代码..."],
"حساب قبلی تلگرام با موفقیت با حساب فعلی ادغام شد.":["The previous Telegram account was successfully merged with the current account.","La cuenta anterior de Telegram se fusionó correctamente con la cuenta actual.","L’ancien compte Telegram a été fusionné avec succès avec le compte actuel.","Das vorherige Telegram-Konto wurde erfolgreich mit dem aktuellen Konto zusammengeführt.","之前的 Telegram 账户已成功合并到当前账户。"],
"اتصال تلگرام به همین حساب انجام شد.":["Telegram was linked to this account.","Telegram se vinculó a esta cuenta.","Telegram a été associé à ce compte.","Telegram wurde mit diesem Konto verknüpft.","Telegram 已关联到此账户。"],
"ورود مستقل با تلگرام با موفقیت انجام شد.":["Signed in with Telegram successfully.","Inicio de sesión con Telegram realizado correctamente.","Connexion via Telegram réussie.","Erfolgreich mit Telegram angemeldet.","已成功使用 Telegram 登录。"],
"تلگرام به حساب فعلی متصل شد.":["Telegram is now linked to the current account.","Telegram se ha vinculado a la cuenta actual.","Telegram est maintenant associé au compte actuel.","Telegram ist jetzt mit dem aktuellen Konto verknüpft.","Telegram 已关联到当前账户。"],
"ورود با تلگرام انجام شد.":["Signed in with Telegram.","Sesión iniciada con Telegram.","Connexion avec Telegram effectuée.","Mit Telegram angemeldet.","已使用 Telegram 登录。"],
"تأیید کد ناموفق بود.":["Code verification failed.","La verificación del código falló.","La vérification du code a échoué.","Code-Verifizierung fehlgeschlagen.","验证码验证失败。"],
"ورود تلگرام ناموفق بود:":["Telegram sign-in failed:","El inicio de sesión de Telegram falló:","Échec de la connexion Telegram :","Telegram-Anmeldung fehlgeschlagen:","Telegram 登录失败："],
"نشست حساب در دسترس نیست.":["Account session is unavailable.","La sesión de la cuenta no está disponible.","La session du compte est indisponible.","Die Kontositzung ist nicht verfügbar.","账户会话不可用。"],
"○ ایمیل ثبت نشده":["○ Email not registered","○ Correo no registrado","○ E-mail non enregistré","○ E-Mail nicht registriert","○ 邮箱未注册"],
"○ متصل نیست":["○ Not connected","○ No conectado","○ Non connecté","○ Nicht verbunden","○ 未连接"],
"جیمیل برای حساب فعلی و تلگرام پس از اتصال، به همین پروفایل متصل می‌مانند.":["Gmail for the current account and Telegram after linking remain connected to this profile.","Gmail de la cuenta actual y Telegram, una vez vinculados, permanecerán conectados a este perfil.","Gmail du compte actuel et Telegram, une fois associé, resteront liés à ce profil.","Gmail des aktuellen Kontos und Telegram bleiben nach der Verknüpfung mit diesem Profil verbunden.","当前账户的 Gmail 以及关联后的 Telegram 都会保持连接到此档案。"],
"وضعیت اتصال بارگذاری نشد:":["Could not load connection status:","No se pudo cargar el estado de conexión:","Impossible de charger l’état de connexion :","Verbindungsstatus konnte nicht geladen werden:","无法加载连接状态："],
"ارسال لینک ورود ناموفق بود:":["Could not send sign-in link:","No se pudo enviar el enlace de inicio de sesión:","Impossible d’envoyer le lien de connexion :","Anmeldelink konnte nicht gesendet werden:","无法发送登录链接："],
"ارسال پیامک انجام نشد:":["Could not send SMS:","No se pudo enviar el SMS:","Impossible d’envoyer le SMS :","SMS konnte nicht gesendet werden:","无法发送短信："],
"ایمیل، نام و رمز حداقل ۱۲ کاراکتری لازم است.":["Email, name, and a password of at least 12 characters are required.","Se requieren correo, nombre y una contraseña de al menos 12 caracteres.","L’e-mail, le nom et un mot de passe d’au moins 12 caractères sont requis.","E-Mail, Name und ein Passwort mit mindestens 12 Zeichen sind erforderlich.","需要填写邮箱、姓名和至少 12 个字符的密码。"],
"ثبت‌نام انجام نشد. اطلاعات را بررسی کن و دوباره تلاش کن.":["Sign-up failed. Check your information and try again.","No se pudo registrar. Comprueba tus datos e inténtalo de nuevo.","L’inscription a échoué. Vérifiez vos informations et réessayez.","Registrierung fehlgeschlagen. Überprüfe deine Angaben und versuche es erneut.","注册失败。请检查信息后重试。"],
"ثبت‌نام و ورود آنلاین انجام شد؛ به پروفایل منتقل شدی.":["Sign-up and online sign-in completed; you were taken to your profile.","Registro e inicio de sesión completados; se abrió tu perfil.","Inscription et connexion terminées ; votre profil s’est ouvert.","Registrierung und Online-Anmeldung abgeschlossen; du wurdest zu deinem Profil weitergeleitet.","注册和在线登录已完成；已跳转到你的个人资料。"],
"ثبت‌نام انجام شد؛ ایمیل تأیید را بررسی کن. پس از تأیید، از همین بخش وارد شو.":["Sign-up completed; check your email for verification. After verifying, sign in here.","Registro completado; revisa tu correo para verificarlo. Después, inicia sesión aquí.","Inscription terminée ; vérifiez votre e-mail. Après confirmation, connectez-vous ici.","Registrierung abgeschlossen; prüfe deine E-Mail zur Bestätigung. Melde dich danach hier an.","注册完成；请检查邮箱完成验证。验证后可在此登录。"],
"ایمیل و رمز عبور را کامل وارد کن.":["Enter both your email and password.","Introduce tu correo y contraseña.","Saisissez votre e-mail et votre mot de passe.","Gib deine E-Mail-Adresse und dein Passwort ein.","请输入邮箱和密码。"],
"ایمیل حساب هنوز تأیید نشده است. ابتدا ایمیل تأیید را باز کن؛ پنجره ورود باز می‌ماند.":["Your account email is not verified yet. Open the verification email first; the sign-in window will stay open.","El correo de tu cuenta aún no está verificado. Abre primero el correo de verificación; la ventana de inicio de sesión permanecerá abierta.","L’adresse e-mail de votre compte n’est pas encore vérifiée. Ouvrez d’abord l’e-mail de vérification ; la fenêtre de connexion restera ouverte.","Deine Konto-E-Mail ist noch nicht bestätigt. Öffne zuerst die Bestätigungs-E-Mail; das Anmeldefenster bleibt geöffnet.","账户邮箱尚未验证。请先打开验证邮件；登录窗口会保持打开。"],
"ایمیل یا رمز عبور اشتباه است. رمز را دوباره بررسی کن؛ پنجره ورود باز می‌ماند. اگر رمز را فراموش کرده‌ای، بازیابی رمز را انتخاب کن.":["Email or password is incorrect. Check your password; the sign-in window will stay open. If you forgot it, choose password recovery.","El correo o la contraseña son incorrectos. Comprueba la contraseña; la ventana seguirá abierta. Si la olvidaste, selecciona recuperar contraseña.","L’e-mail ou le mot de passe est incorrect. Vérifiez votre mot de passe ; la fenêtre restera ouverte. Si vous l’avez oublié, choisissez la récupération du mot de passe.","E-Mail oder Passwort ist falsch. Überprüfe dein Passwort; das Anmeldefenster bleibt geöffnet. Falls du es vergessen hast, wähle die Passwortwiederherstellung.","邮箱或密码错误。请检查密码；登录窗口会保持打开。如果忘记密码，请选择找回密码。"],
"تلاش‌های ورود زیاد بوده است؛ کمی صبر کن و دوباره امتحان کن.":["There have been too many sign-in attempts; wait a little and try again.","Ha habido demasiados intentos de inicio de sesión; espera un poco e inténtalo de nuevo.","Trop de tentatives de connexion ; patientez un peu puis réessayez.","Zu viele Anmeldeversuche; warte kurz und versuche es erneut.","登录尝试次数过多；请稍等后重试。"],
"ورود انجام نشد؛ وضعیت حساب و اتصال را بررسی کن.":["Sign-in failed; check your account and connection.","No se pudo iniciar sesión; comprueba tu cuenta y la conexión.","La connexion a échoué ; vérifiez votre compte et votre connexion.","Anmeldung fehlgeschlagen; überprüfe dein Konto und die Verbindung.","登录失败；请检查账户和网络连接。"],
"ورود آنلاین انجام شد؛ به پروفایل منتقل شدی.":["Online sign-in completed; you were taken to your profile.","Inicio de sesión en línea completado; se abrió tu perfil.","Connexion en ligne terminée ; votre profil s’est ouvert.","Online-Anmeldung abgeschlossen; du wurdest zu deinem Profil weitergeleitet.","在线登录完成；已跳转到你的个人资料。"],
"ارتباط با سرویس ورود برقرار نشد.":["Could not connect to the sign-in service.","No se pudo conectar con el servicio de inicio de sesión.","Impossible de se connecter au service de connexion.","Verbindung zum Anmeldedienst fehlgeschlagen.","无法连接到登录服务。"],
"از حساب آنلاین و حساب محلی خارج شدی.":["You have signed out of your online and local accounts.","Has cerrado sesión en tus cuentas en línea y local.","Vous êtes déconnecté de vos comptes en ligne et local.","Du hast dich von deinem Online- und lokalen Konto abgemeldet.","你已退出在线账户和本地账户。"],
"خطای خروج:":["Sign-out error:","Error al cerrar sesión:","Erreur de déconnexion :","Abmeldefehler:","退出登录错误："],
"خوانده شد":["Read","Leído","Lu","Gelesen","已读"],
"ورود حساب لازم است":["Account sign-in required","Se requiere iniciar sesión","Connexion au compte requise","Kontoanmeldung erforderlich","需要登录账户"],
"در حال حذف دائمی همه اعلان‌ها از سرور…":["Permanently deleting all notifications from the server…","Eliminando permanentemente todas las notificaciones del servidor…","Suppression définitive de toutes les notifications du serveur…","Alle Benachrichtigungen werden dauerhaft vom Server gelöscht…","正在从服务器永久删除所有通知…"],
"تمام اعلان‌ها حذف شدند؛":["All notifications were deleted;","Se eliminaron todas las notificaciones;","Toutes les notifications ont été supprimées ;","Alle Benachrichtigungen wurden gelöscht;","所有通知已删除；"],
"حذف کامل انجام نشد:":["Deletion could not be completed:","No se pudo completar la eliminación:","La suppression n’a pas pu être terminée :","Löschen konnte nicht abgeschlossen werden:","删除未能完成："],
"درخواست حذف حساب غیرفعال است؛ تابع امن سمت سرور هنوز وجود ندارد و هیچ درخواستی ارسال نشده است.":["Account deletion is disabled; the secure server function is not available yet, and no request was sent.","La eliminación de cuentas está desactivada; la función segura del servidor aún no existe y no se envió ninguna solicitud.","La suppression du compte est désactivée ; la fonction serveur sécurisée n’est pas encore disponible et aucune demande n’a été envoyée.","Die Kontolöschung ist deaktiviert; die sichere Serverfunktion ist noch nicht vorhanden und es wurde keine Anfrage gesendet.","账户删除功能已禁用；安全服务器函数尚不可用，未发送任何请求。"],
"آماده‌سازی حساب کامل نشد. برای جلوگیری از ورود به صفحه ناقص، دوباره تلاش کن یا امن بازگرد.":["Account setup did not finish. To avoid opening an incomplete page, try again or return safely.","La configuración de la cuenta no terminó. Para evitar abrir una página incompleta, inténtalo de nuevo o vuelve de forma segura.","La configuration du compte n’est pas terminée. Pour éviter d’ouvrir une page incomplète, réessayez ou revenez en toute sécurité.","Die Kontoeinrichtung wurde nicht abgeschlossen. Versuche es erneut oder kehre sicher zurück, damit keine unvollständige Seite geöffnet wird.","账户设置未完成。为避免打开不完整页面，请重试或安全返回。"],
"حساب آنلاین PlayVault متصل شد.":["PlayVault online account connected.","Cuenta en línea de PlayVault conectada.","Compte PlayVault en ligne connecté.","PlayVault-Onlinekonto verbunden.","PlayVault 在线账户已连接。"],
"حساب آنلاین معتبر نیست.":["Online account is invalid.","La cuenta en línea no es válida.","Le compte en ligne n’est pas valide.","Das Onlinekonto ist ungültig.","在线账户无效。"],
"در حال همگام‌سازی…":["Syncing…","Sincronizando…","Synchronisation…","Synchronisierung…","正在同步…"],
"خطا در علاقه‌مندی‌ها:":["Favorites error:","Error en favoritos:","Erreur des favoris :","Fehler bei Favoriten:","收藏夹错误："],
"خواندن علاقه‌مندی‌ها:":["Loading favorites:","Cargando favoritos:","Chargement des favoris :","Favoriten werden geladen:","读取收藏夹："],
"خواندن نقدها:":["Loading reviews:","Cargando reseñas:","Chargement des avis :","Rezensionen werden geladen:","读取评价："],
"خطای همگام‌سازی:":["Sync error:","Error de sincronización:","Erreur de synchronisation :","Synchronisierungsfehler:","同步错误："],
"ابتدا متن نمونه وارد کن.":["Enter sample text first.","Introduce primero un texto de ejemplo.","Saisissez d’abord un texte d’exemple.","Gib zuerst einen Beispieltext ein.","请先输入示例文本。"],
"آدرس Function تنظیم نشده است.":["Function URL is not configured.","La URL de la función no está configurada.","L’URL de la fonction n’est pas configurée.","Die Function-URL ist nicht konfiguriert.","函数 URL 尚未配置。"],
"در حال ارسال درخواست…":["Sending request…","Enviando solicitud…","Envoi de la requête…","Anfrage wird gesendet…","正在发送请求…"],
"تحلیل دریافت شد.":["Analysis received.","Análisis recibido.","Analyse reçue.","Analyse empfangen.","已收到分析结果。"],
"خطا در اتصال بات:":["Bot connection error:","Error de conexión del bot:","Erreur de connexion au bot :","Bot-Verbindungsfehler:","机器人连接错误："],
"یادداشت مدیر برای ثبت در گزارش (اختیاری):":["Moderator note for the report (optional):","Nota del moderador para el informe (opcional):","Note du modérateur pour le rapport (facultatif) :","Moderationsnotiz für den Bericht (optional):","供记录到报告中的管理员备注（可选）："],
"فقط مدیر تأییدشده می‌تواند صف نظارت را ببیند.":["Only a verified admin can view the moderation queue.","Solo un administrador verificado puede ver la cola de moderación.","Seul un administrateur vérifié peut consulter la file de modération.","Nur ein verifizierter Administrator kann die Moderationswarteschlange sehen.","只有经过验证的管理员才能查看审核队列。"],
"پروفایل بارگذاری نشد:":["Profile could not be loaded:","No se pudo cargar el perfil:","Impossible de charger le profil :","Profil konnte nicht geladen werden:","无法加载个人资料："],
"در پاسخ به:":["In reply to:","En respuesta a:","En réponse à :","Als Antwort auf:","回复："],
"ابتدا گفت‌وگوی مربوط را باز کن.":["Open the relevant conversation first.","Primero abre la conversación correspondiente.","Ouvrez d’abord la conversation concernée.","Öffne zuerst die entsprechende Unterhaltung.","请先打开相关对话。"],
"پیام اصلی دیگر در این گفتگو در دسترس نیست.":["The original message is no longer available in this conversation.","El mensaje original ya no está disponible en esta conversación.","Le message d’origine n’est plus disponible dans cette conversation.","Die ursprüngliche Nachricht ist in dieser Unterhaltung nicht mehr verfügbar.","原始消息在此对话中已不可用。"],
"نمایش پیام اصلی انجام نشد.":["Could not display the original message.","No se pudo mostrar el mensaje original.","Impossible d’afficher le message d’origine.","Die Originalnachricht konnte nicht angezeigt werden.","无法显示原始消息。"],
"به پیام اصلی برگشتی.":["Returned to the original message.","Has vuelto al mensaje original.","Retour au message d’origine.","Zur ursprünglichen Nachricht zurückgekehrt.","已返回原始消息。"],
"یک گفتگو را از فهرست انتخاب کن.":["Select a conversation from the list.","Selecciona una conversación de la lista.","Sélectionnez une conversation dans la liste.","Wähle eine Unterhaltung aus der Liste.","请从列表中选择一个对话。"],
"برای ارسال پیام، یک گفتگو انتخاب کن.":["Select a conversation to send a message.","Selecciona una conversación para enviar un mensaje.","Sélectionnez une conversation pour envoyer un message.","Wähle eine Unterhaltung aus, um eine Nachricht zu senden.","请选择一个对话以发送消息。"],
"بارگذاری پیام‌های قدیمی‌تر":["Load older messages","Cargar mensajes anteriores","Charger les anciens messages","Ältere Nachrichten laden","加载更早的消息"],
"حداکثر ۵ فایل، هرکدام تا ۱۰ مگابایت":["Up to 5 files, each up to 10 MB","Hasta 5 archivos, de hasta 10 MB cada uno","Jusqu’à 5 fichiers, de 10 Mo maximum chacun","Bis zu 5 Dateien mit jeweils maximal 10 MB","最多 5 个文件，每个最大 10 MB"],
"اتصال اینترنت در زمان انتظار برنگشت.":["Internet connection did not return in time.","La conexión a Internet no se restableció a tiempo.","La connexion Internet n’est pas revenue à temps.","Die Internetverbindung wurde nicht rechtzeitig wiederhergestellt.","网络连接未能及时恢复。"],
"اتصال قطع است؛ منتظر وصل‌شدن اینترنت…":["Connection lost; waiting for internet…","Conexión perdida; esperando a que vuelva Internet…","Connexion perdue ; attente du retour d’Internet…","Verbindung unterbrochen; warte auf Internetverbindung…","连接已断开；正在等待网络恢复…"],
"بارگذاری ناموفق بود؛ تلاش دوباره…":["Upload failed; retrying…","La carga falló; reintentando…","Échec du téléversement ; nouvelle tentative…","Upload fehlgeschlagen; erneuter Versuch…","上传失败；正在重试…"],
"بارگذاری فایل ناموفق بود.":["File upload failed.","No se pudo cargar el archivo.","Échec du téléversement du fichier.","Datei-Upload fehlgeschlagen.","文件上传失败。"],
"ابتدا یک گیرنده معتبر انتخاب کن.":["Select a valid recipient first.","Primero selecciona un destinatario válido.","Sélectionnez d’abord un destinataire valide.","Wähle zuerst einen gültigen Empfänger aus.","请先选择有效的接收者。"],
"نوع فایل پشتیبانی نمی‌شود:":["Unsupported file type:","Tipo de archivo no compatible:","Type de fichier non pris en charge :","Nicht unterstützter Dateityp:","不支持的文件类型："],
"هر فایل باید حداکثر ۲۵ مگابایت و غیرخالی باشد:":["Each file must be non-empty and no larger than 25 MB:","Cada archivo no debe estar vacío y debe tener un máximo de 25 MB:","Chaque fichier doit être non vide et ne pas dépasser 25 Mo :","Jede Datei muss nicht leer sein und darf höchstens 25 MB groß sein:","每个文件必须非空且不超过 25 MB："]
});


Object.assign(rows,{
"در حال ساخت درخواست اتصال...":["Creating connection request...","Creando solicitud de conexión...","Création de la demande de connexion...","Verbindungsanfrage wird erstellt...","正在创建连接请求..."],
"ساخت درخواست ورود انجام نشد.":["Could not create sign-in request.","No se pudo crear la solicitud de inicio de sesión.","Impossible de créer la demande de connexion.","Anmeldeanfrage konnte nicht erstellt werden.","无法创建登录请求。"],
"ورود تلگرام در دسترس نیست.":["Telegram sign-in is unavailable.","El inicio de sesión de Telegram no está disponible.","La connexion Telegram est indisponible.","Telegram-Anmeldung ist nicht verfügbar.","Telegram 登录不可用。"],
"درخواست ورود پیدا نشد؛ دوباره شروع کن.":["Sign-in request not found; start again.","No se encontró la solicitud de inicio de sesión; empieza de nuevo.","Demande de connexion introuvable ; recommencez.","Anmeldeanfrage nicht gefunden; starte erneut.","未找到登录请求；请重新开始。"],
"حساب قدیمی و اطلاعات قابل‌انتقال آن با حساب فعلی ادغام شد؛ مالکیت و Plus حساب فعلی حفظ شد.":["The old account and its transferable data were merged into the current account; current ownership and Plus status were preserved.","La cuenta anterior y sus datos transferibles se combinaron con la cuenta actual; se conservaron la propiedad y el estado Plus actuales.","L’ancien compte et ses données transférables ont été fusionnés avec le compte actuel ; la propriété et le statut Plus actuels ont été conservés.","Das alte Konto und seine übertragbaren Daten wurden mit dem aktuellen Konto zusammengeführt; Eigentümerschaft und Plus-Status des aktuellen Kontos blieben erhalten.","旧账户及其可迁移数据已合并到当前账户；当前账户的所有权和 Plus 状态均已保留。"],
"برای امنیت، کلید ورود فقط در حافظه موقت نگهداری می‌شود؛ درخواست قبلی پس از بارگذاری دوباره قابل بازیابی نیست. ورود تلگرام را دوباره آغاز کن.":["For security, the sign-in key is kept only in temporary memory; the previous request cannot be recovered after reloading. Start Telegram sign-in again.","Por seguridad, la clave de inicio de sesión solo se guarda en memoria temporal; la solicitud anterior no se puede recuperar después de recargar. Inicia de nuevo el acceso con Telegram.","Pour des raisons de sécurité, la clé de connexion est conservée uniquement en mémoire temporaire ; la demande précédente ne peut pas être récupérée après rechargement. Recommencez la connexion Telegram.","Aus Sicherheitsgründen wird der Anmeldeschlüssel nur im temporären Speicher gehalten; die vorherige Anfrage kann nach dem Neuladen nicht wiederhergestellt werden. Starte die Telegram-Anmeldung erneut.","出于安全考虑，登录密钥仅保存在临时内存中；重新加载后无法恢复之前的请求。请重新开始 Telegram 登录。"],
"درخواست قبلی منقضی شده است؛ یک درخواست تازه بساز.":["The previous request has expired; create a new one.","La solicitud anterior ha caducado; crea una nueva.","La demande précédente a expiré ; créez-en une nouvelle.","Die vorherige Anfrage ist abgelaufen; erstelle eine neue.","之前的请求已过期；请创建新请求。"],
"درخواست قبلی بازیابی شد. بعد از انجام مراحل در بات، کد شش‌رقمی را همین‌جا وارد کن.":["Previous request restored. After completing the bot steps, enter the six-digit code here.","Se restauró la solicitud anterior. Después de completar los pasos del bot, introduce aquí el código de seis dígitos.","La demande précédente a été restaurée. Après les étapes du bot, saisissez ici le code à six chiffres.","Vorherige Anfrage wiederhergestellt. Gib nach Abschluss der Bot-Schritte hier den sechsstelligen Code ein.","已恢复之前的请求。完成机器人步骤后，请在此输入六位验证码。"],
"ارسال ایمیل پشت‌سرهم مجاز نیست؛ حدود ۶۰ ثانیه صبر کن و سپس دوباره تلاش کن.":["Repeated email requests are not allowed; wait about 60 seconds before trying again.","No se permiten solicitudes de correo consecutivas; espera unos 60 segundos antes de volver a intentarlo.","Les demandes d’e-mail répétées ne sont pas autorisées ; attendez environ 60 secondes avant de réessayer.","Aufeinanderfolgende E-Mail-Anfragen sind nicht erlaubt; warte etwa 60 Sekunden und versuche es erneut.","不允许连续发送邮件请求；请等待约 60 秒后再试。"],
"اتصال امن آماده نیست؛ اینترنت و بارگذاری کتابخانه را بررسی کن.":["Secure connection is not ready; check your internet and library loading.","La conexión segura no está lista; comprueba Internet y la carga de la biblioteca.","La connexion sécurisée n’est pas prête ; vérifiez Internet et le chargement de la bibliothèque.","Sichere Verbindung ist nicht bereit; überprüfe Internet und das Laden der Bibliothek.","安全连接尚未就绪；请检查网络和库加载情况。"],
"اعلان‌ها در دستگاه خوانده‌شده علامت خوردند، اما همگام‌سازی سرور ناموفق بود.":["Notifications were marked as read on this device, but server sync failed.","Las notificaciones se marcaron como leídas en este dispositivo, pero falló la sincronización con el servidor.","Les notifications ont été marquées comme lues sur cet appareil, mais la synchronisation avec le serveur a échoué.","Benachrichtigungen wurden auf diesem Gerät als gelesen markiert, aber die Serversynchronisierung ist fehlgeschlagen.","通知已在此设备上标记为已读，但服务器同步失败。"],
"همه اعلان‌های این حساب، از جمله سوابق ذخیره‌شده روی سرور، برای همیشه حذف شوند؟ این کار قابل بازگشت نیست.":["Permanently delete all notifications for this account, including server records? This action cannot be undone.","¿Eliminar permanentemente todas las notificaciones de esta cuenta, incluidos los registros del servidor? Esta acción no se puede deshacer.","Supprimer définitivement toutes les notifications de ce compte, y compris les enregistrements du serveur ? Cette action est irréversible.","Alle Benachrichtigungen dieses Kontos einschließlich der Servereinträge dauerhaft löschen? Dies kann nicht rückgängig gemacht werden.","是否永久删除此账户的所有通知，包括服务器记录？此操作无法撤销。"],
"سرور هنوز":["The server still","El servidor todavía","Le serveur indique encore","Der Server zeigt weiterhin","服务器仍然"],
"اعلان باقی‌مانده نشان می‌دهد؛ حذف کامل تأیید نشد.":["shows a remaining notification; complete deletion was not confirmed.","muestra una notificación pendiente; no se confirmó la eliminación completa.","indique qu’une notification subsiste ; la suppression complète n’a pas été confirmée.","zeigt noch eine Benachrichtigung an; die vollständige Löschung wurde nicht bestätigt.","显示仍有通知；未能确认完全删除。"],
"رکورد از سرور و همه اعلان‌های محلی پاک شد.":["The record was removed from the server and all local notifications.","El registro se eliminó del servidor y de todas las notificaciones locales.","L’enregistrement a été supprimé du serveur et de toutes les notifications locales.","Der Eintrag wurde vom Server und aus allen lokalen Benachrichtigungen entfernt.","记录已从服务器和所有本地通知中删除。"],
"ثبت‌نام موفق":["Sign-up successful","Registro completado","Inscription réussie","Registrierung erfolgreich","注册成功"],
"ابتدا از بخش ورود آنلاین Supabase وارد شو.":["Sign in through the Supabase online sign-in section first.","Inicia sesión primero desde la sección de acceso en línea de Supabase.","Connectez-vous d’abord depuis la section de connexion en ligne Supabase.","Melde dich zuerst über den Online-Anmeldebereich von Supabase an.","请先通过 Supabase 在线登录区域登录。"],
"پیوند حساب محلی برقرار نشد؛ دوباره وارد شو.":["Could not link the local account; sign in again.","No se pudo vincular la cuenta local; inicia sesión de nuevo.","Impossible de lier le compte local ; reconnectez-vous.","Das lokale Konto konnte nicht verknüpft werden; melde dich erneut an.","无法关联本地账户；请重新登录。"],
"وضعیت حساب: PlayVault Plus فعال":["Account status: PlayVault Plus active","Estado de la cuenta: PlayVault Plus activo","Statut du compte : PlayVault Plus actif","Kontostatus: PlayVault Plus aktiv","账户状态：PlayVault Plus 已激活"],
"بررسی مدیر: اخطار محتوایی ثبت شد.":["Moderator review: content warning recorded.","Revisión del moderador: se registró una advertencia de contenido.","Vérification de modération : avertissement de contenu enregistré.","Moderationsprüfung: Inhaltswarnung erfasst.","管理员审核：已记录内容警告。"],
"پیام‌ها دریافت شدند؛ برای نمایش آواتار، مجوز خواندن پروفایل عمومی را در SQL فعال کن.":["Messages were received; to show avatars, enable public profile read access in SQL.","Se recibieron los mensajes; para mostrar avatares, activa el permiso de lectura del perfil público en SQL.","Messages reçus ; pour afficher les avatars, activez l’autorisation de lecture des profils publics dans SQL.","Nachrichten empfangen; aktiviere zum Anzeigen von Avataren den Lesezugriff auf öffentliche Profile in SQL.","已收到消息；如需显示头像，请在 SQL 中启用公开档案读取权限。"],
"بازگشت به پیام اصلی ناموفق بود:":["Could not return to the original message:","No se pudo volver al mensaje original:","Impossible de revenir au message d’origine :","Rückkehr zur Originalnachricht fehlgeschlagen:","无法返回原始消息："],
"در حال ثبت امن پیام…":["Saving message securely…","Guardando el mensaje de forma segura…","Enregistrement sécurisé du message…","Nachricht wird sicher gespeichert…","正在安全保存消息…"],
"ابتدا گفتگوی مقصد را باز کن.":["Open the destination conversation first.","Primero abre la conversación de destino.","Ouvrez d’abord la conversation de destination.","Öffne zuerst die Zielunterhaltung.","请先打开目标对话。"],
"برای زمان‌بندی، متن پیام را بنویس.":["Enter the message text to schedule it.","Escribe el texto del mensaje para programarlo.","Saisissez le texte du message pour le programmer.","Gib den Nachrichtentext ein, um ihn zu planen.","请输入要定时发送的消息内容。"],
"فعلاً زمان‌بندی فقط برای پیام متنی فعال است؛ فایل را جداگانه ارسال کن.":["Scheduling currently supports text messages only; send files separately.","Por ahora, la programación solo admite mensajes de texto; envía los archivos por separado.","Pour le moment, la programmation concerne uniquement les messages texte ; envoyez les fichiers séparément.","Die Planung ist derzeit nur für Textnachrichten verfügbar; sende Dateien separat.","目前仅支持定时发送文本消息；请单独发送文件。"],
"زمان ارسال به وقت محلی دستگاه، با قالب YYYY-MM-DDTHH:mm وارد کن:":["Enter the send time in your device's local time using YYYY-MM-DDTHH:mm:","Introduce la hora de envío según la hora local del dispositivo con el formato YYYY-MM-DDTHH:mm:","Saisissez l’heure d’envoi selon l’heure locale de l’appareil au format YYYY-MM-DDTHH:mm :","Gib die Sendezeit in der lokalen Gerätezeit im Format YYYY-MM-DDTHH:mm ein:","请按设备本地时间输入发送时间，格式为 YYYY-MM-DDTHH:mm："],
"زمان باید دست‌کم یک دقیقه در آینده باشد.":["The time must be at least one minute in the future.","La hora debe ser al menos un minuto posterior.","L’heure doit être située au moins une minute dans le futur.","Die Zeit muss mindestens eine Minute in der Zukunft liegen.","时间必须至少在一分钟之后。"],
"گفتگوی معتبر دونفره پیدا نشد.":["No valid one-to-one conversation was found.","No se encontró una conversación individual válida.","Aucune conversation individuelle valide n’a été trouvée.","Keine gültige Einzelunterhaltung gefunden.","未找到有效的一对一对话。"],
"پیام برای":["Message scheduled for","Mensaje programado para","Message programmé pour","Nachricht geplant für","消息定时发送时间："],
"زمان‌بندی شد؛ تا زمان اجرای Worker در صف می‌ماند.":["Scheduled; it will remain queued until the worker runs.","Programado; permanecerá en cola hasta que se ejecute el worker.","Programmé ; le message restera en attente jusqu’à l’exécution du worker.","Geplant; bleibt in der Warteschlange, bis der Worker ausgeführt wird.","已安排；消息将留在队列中，直到 Worker 执行。"],
"زمان‌بندی انجام نشد:":["Scheduling failed:","No se pudo programar:","Échec de la programmation :","Planung fehlgeschlagen:","定时安排失败："],
"برای دیدن پیام‌ها وارد حساب شو.":["Sign in to view messages.","Inicia sesión para ver los mensajes.","Connectez-vous pour voir les messages.","Melde dich an, um Nachrichten zu sehen.","请登录以查看消息。"],
"بارگذاری صف ناموفق بود:":["Could not load the queue:","No se pudo cargar la cola:","Impossible de charger la file d’attente :","Warteschlange konnte nicht geladen werden:","无法加载队列："],
"پیام زمان‌بندی‌شده‌ای وجود ندارد.":["There are no scheduled messages.","No hay mensajes programados.","Aucun message programmé.","Keine geplanten Nachrichten vorhanden.","没有定时消息。"],
"لغو زمان‌بندی ناموفق بود:":["Could not cancel the scheduled message:","No se pudo cancelar el mensaje programado:","Impossible d’annuler le message programmé :","Geplante Nachricht konnte nicht abgebrochen werden:","无法取消定时消息："],
"برای جست‌وجوی GIF یا استیکر، عبارت موردنظر را وارد کن.":["Enter a search term to find a GIF or sticker.","Introduce un término para buscar un GIF o una pegatina.","Saisissez un terme pour rechercher un GIF ou un autocollant.","Gib einen Suchbegriff ein, um ein GIF oder einen Sticker zu finden.","输入关键词以搜索 GIF 或贴纸。"],
"حداقل دو نویسه برای جست‌وجو وارد کن.":["Enter at least two characters to search.","Introduce al menos dos caracteres para buscar.","Saisissez au moins deux caractères pour rechercher.","Gib mindestens zwei Zeichen für die Suche ein.","请输入至少两个字符进行搜索。"],
"محدودیت موقت جست‌وجو فعال شده؛ کمی بعد دوباره امتحان کن.":["A temporary search limit is active; try again shortly.","Hay un límite temporal de búsqueda; inténtalo de nuevo más tarde.","Une limite temporaire de recherche est active ; réessayez dans un instant.","Eine vorübergehende Suchbegrenzung ist aktiv; versuche es später erneut.","搜索暂时受限；请稍后重试。"],
"نشانی GIF معتبر نیست.":["The GIF address is invalid.","La dirección del GIF no es válida.","L’adresse du GIF n’est pas valide.","Die GIF-Adresse ist ungültig.","GIF 地址无效。"],
"GIF به پیام اضافه شد؛ برای ارسال، دکمهٔ ارسال را بزن.":["GIF added to the message; press Send to send it.","GIF añadido al mensaje; pulsa Enviar para enviarlo.","GIF ajouté au message ; appuyez sur Envoyer pour l’envoyer.","GIF zur Nachricht hinzugefügt; drücke auf Senden, um es zu verschicken.","GIF 已添加到消息；点击发送按钮即可发送。"],
"افزودن GIF ناموفق بود.":["Could not add the GIF.","No se pudo añadir el GIF.","Impossible d’ajouter le GIF.","GIF konnte nicht hinzugefügt werden.","添加 GIF 失败。"],
"موقعیت‌یابی در این مرورگر پشتیبانی نمی‌شود.":["Location is not supported in this browser.","Este navegador no admite la ubicación.","La géolocalisation n’est pas prise en charge par ce navigateur.","Dieser Browser unterstützt keine Standortbestimmung.","此浏览器不支持定位。"],
"ابتدا گفتگوی موردنظر را باز کن.":["Open the conversation first.","Primero abre la conversación deseada.","Ouvrez d’abord la conversation souhaitée.","Öffne zuerst die gewünschte Unterhaltung.","请先打开目标对话。"],
"با اجازهٔ موقعیت‌یابی مرورگر، موقعیت تقریبی فعلی تو (حدود ۱۰۰ متر) برای گیرندهٔ همین گفتگو ارسال شود؟ این کار فقط یک‌بار انجام می‌شود و ردیابی زنده نیست.":["With browser location permission, send your approximate current location (about 100 m accuracy) to this conversation's recipient? This is a one-time share, not live tracking.","¿Enviar tu ubicación aproximada actual (unos 100 m) al destinatario de esta conversación con permiso del navegador? Se comparte una sola vez, no es seguimiento en directo.","Avec l’autorisation de géolocalisation du navigateur, envoyer votre position approximative actuelle (environ 100 m) au destinataire de cette conversation ? Le partage est ponctuel, pas un suivi en direct.","Mit Standortfreigabe des Browsers deinen ungefähren aktuellen Standort (ca. 100 m) an den Empfänger dieser Unterhaltung senden? Dies ist eine einmalige Freigabe, keine Live-Ortung.","是否在获得浏览器定位许可后，将你当前的大致位置（约 100 米精度）发送给此对话的接收者？这仅分享一次，不是实时追踪。"],
"در حال دریافت موقعیت تقریبی…":["Getting approximate location…","Obteniendo ubicación aproximada…","Récupération de la position approximative…","Ungefährer Standort wird ermittelt…","正在获取大致位置…"],
"ارسال موقعیت انجام نشد:":["Could not share location:","No se pudo compartir la ubicación:","Impossible de partager la position :","Standort konnte nicht geteilt werden:","无法分享位置："],
"تشخیص گفتار در این مرورگر پشتیبانی نمی‌شود؛ از میکروفون صفحه‌کلید گوشی استفاده کن.":["Speech recognition is not supported in this browser; use your phone keyboard's microphone.","Este navegador no admite el reconocimiento de voz; usa el micrófono del teclado del teléfono.","La reconnaissance vocale n’est pas prise en charge par ce navigateur ; utilisez le micro du clavier du téléphone.","Dieser Browser unterstützt keine Spracherkennung; verwende das Mikrofon deiner Telefontastatur.","此浏览器不支持语音识别；请使用手机键盘上的麦克风。"],
"تبدیل گفتار متوقف شد.":["Speech transcription stopped.","Se detuvo la transcripción de voz.","La transcription vocale a été arrêtée.","Sprachtranskription gestoppt.","语音转写已停止。"],
"برای تبدیل گفتار به متن، مرورگر ممکن است صدای تو را به سرویس تشخیص گفتار خودش بفرستد. ادامه می‌دهی؟ متن قبل از ارسال قابل ویرایش است و خودکار ارسال نمی‌شود.":["To transcribe speech, your browser may send audio to its speech-recognition service. Continue? You can edit the text before sending; it will not be sent automatically.","Para transcribir voz, el navegador puede enviar el audio a su servicio de reconocimiento. ¿Continuar? Puedes editar el texto antes de enviarlo; no se enviará automáticamente.","Pour transcrire la parole, votre navigateur peut envoyer l’audio à son service de reconnaissance vocale. Continuer ? Vous pourrez modifier le texte avant l’envoi ; rien ne sera envoyé automatiquement.","Zur Sprachtranskription sendet dein Browser möglicherweise Audio an seinen Spracherkennungsdienst. Fortfahren? Du kannst den Text vor dem Senden bearbeiten; er wird nicht automatisch gesendet.","语音转文字时，浏览器可能会将音频发送到其语音识别服务。是否继续？发送前可以编辑文本，且不会自动发送。"],
"تبدیل گفتار انجام نشد:":["Speech transcription failed:","La transcripción de voz falló:","Échec de la transcription vocale :","Sprachtranskription fehlgeschlagen:","语音转写失败："],
"گفتار به متن تبدیل شد؛ متن را بررسی کن و سپس خودت ارسال کن.":["Speech was transcribed; review the text and send it yourself.","La voz se transcribió; revisa el texto y envíalo tú mismo.","La parole a été transcrite ; vérifiez le texte puis envoyez-le vous-même.","Sprache wurde transkribiert; überprüfe den Text und sende ihn selbst.","语音已转为文字；请检查内容后自行发送。"],
"شنیدن پایان یافت؛ متن قابل‌تشخیصی دریافت نشد.":["Listening ended; no recognizable text was received.","Terminó la escucha; no se recibió texto reconocible.","L’écoute est terminée ; aucun texte reconnaissable n’a été reçu.","Aufnahme beendet; es wurde kein erkennbarer Text empfangen.","聆听已结束；未识别到可用文本。"],
"در حال شنیدن فارسی… برای توقف دوباره همین دکمه را بزن.":["Listening in Persian… press this button again to stop.","Escuchando en persa… pulsa este botón de nuevo para detener.","Écoute en persan… appuyez de nouveau sur ce bouton pour arrêter.","Höre auf Persisch… drücke diese Taste erneut zum Stoppen.","正在聆听波斯语…再次点击此按钮即可停止。"],
"شروع تشخیص گفتار ناموفق بود:":["Could not start speech recognition:","No se pudo iniciar el reconocimiento de voz:","Impossible de démarrer la reconnaissance vocale :","Spracherkennung konnte nicht gestartet werden:","无法启动语音识别："],
"دلیل گزارش این کاربر را کوتاه بنویس:":["Briefly describe why you are reporting this user:","Explica brevemente por qué denuncias a este usuario:","Indiquez brièvement pourquoi vous signalez cet utilisateur :","Beschreibe kurz, warum du diesen Nutzer meldest:","请简要说明举报此用户的原因："],
"دلیل گزارش این محتوا را کوتاه بنویس:":["Briefly describe why you are reporting this content:","Explica brevemente por qué denuncias este contenido:","Indiquez brièvement pourquoi vous signalez ce contenu :","Beschreibe kurz, warum du diesen Inhalt meldest:","请简要说明举报此内容的原因："],
"دلیل گزارش باید بین ۵ تا ۵۰۰ نویسه باشد.":["The report reason must be between 5 and 500 characters.","El motivo del informe debe tener entre 5 y 500 caracteres.","Le motif du signalement doit contenir entre 5 et 500 caractères.","Der Meldegrund muss zwischen 5 und 500 Zeichen lang sein.","举报原因必须为 5 到 500 个字符。"],
"گزارش ارسال نشد:":["Report could not be submitted:","No se pudo enviar el informe:","Le signalement n’a pas pu être envoyé :","Meldung konnte nicht gesendet werden:","举报提交失败："],
"گزارش ثبت شد و برای بررسی مدیران ارسال شد.":["Report submitted for admin review.","Informe registrado y enviado para revisión de los administradores.","Signalement enregistré et envoyé aux administrateurs pour examen.","Meldung wurde zur Prüfung an die Administratoren gesendet.","举报已提交，等待管理员审核。"],
"تابع آمار نصب نشده است؛ فایل SQL راه‌اندازی را در Supabase اجرا کن.":["The statistics function is not installed; run the setup SQL file in Supabase.","La función de estadísticas no está instalada; ejecuta el archivo SQL de configuración en Supabase.","La fonction de statistiques n’est pas installée ; exécutez le fichier SQL de configuration dans Supabase.","Die Statistikfunktion ist nicht installiert; führe die Setup-SQL-Datei in Supabase aus.","统计函数尚未安装；请在 Supabase 中运行初始化 SQL 文件。"],
"عنوان باید بین ۴ تا ۱۲۰ نویسه باشد.":["Title must be between 4 and 120 characters.","El título debe tener entre 4 y 120 caracteres.","Le titre doit contenir entre 4 et 120 caractères.","Der Titel muss zwischen 4 und 120 Zeichen lang sein.","标题必须为 4 到 120 个字符。"],
"توضیحات باید بین ۱۰ تا ۲۰۰۰ نویسه باشد.":["Description must be between 10 and 2,000 characters.","La descripción debe tener entre 10 y 2.000 caracteres.","La description doit contenir entre 10 et 2 000 caractères.","Die Beschreibung muss zwischen 10 und 2.000 Zeichen lang sein.","描述必须为 10 到 2,000 个字符。"],
"نوع بازخورد معتبر نیست.":["Invalid feedback type.","El tipo de comentario no es válido.","Type de retour invalide.","Ungültiger Feedback-Typ.","反馈类型无效。"],
"بازخوردت با موفقیت ثبت شد. ممنون که به بهتر شدن PlayVault کمک می‌کنی!":["Your feedback was submitted successfully. Thanks for helping improve PlayVault!","Tu comentario se envió correctamente. ¡Gracias por ayudar a mejorar PlayVault!","Votre retour a bien été envoyé. Merci de contribuer à l’amélioration de PlayVault !","Dein Feedback wurde erfolgreich gesendet. Danke, dass du PlayVault verbesserst!","反馈已成功提交。感谢你帮助改进 PlayVault！"],
"برای دیدن بازخوردها وارد حساب شو.":["Sign in to view feedback.","Inicia sesión para ver los comentarios.","Connectez-vous pour consulter les retours.","Melde dich an, um Feedback zu sehen.","请登录以查看反馈。"],
"دریافت شد":["Received","Recibido","Reçu","Empfangen","已收到"],
"فعلاً پذیرفته نشد":["Not accepted yet","Aún no aceptado","Pas encore accepté","Noch nicht angenommen","暂未接受"],
"بارگذاری بازخوردها ناموفق بود:":["Could not load feedback:","No se pudo cargar el comentario:","Impossible de charger les retours :","Feedback konnte nicht geladen werden:","无法加载反馈："],
"فقط مالک اجازه دسترسی به پیام‌های تلگرام را دارد.":["Only the owner can access Telegram messages.","Solo el propietario puede acceder a los mensajes de Telegram.","Seul le propriétaire peut accéder aux messages Telegram.","Nur der Eigentümer darf auf Telegram-Nachrichten zugreifen.","只有所有者可以访问 Telegram 消息。"],
"فقط مالک اجازه تغییر وضعیت پیام‌های تلگرام را دارد.":["Only the owner can change Telegram message status.","Solo el propietario puede cambiar el estado de los mensajes de Telegram.","Seul le propriétaire peut modifier le statut des messages Telegram.","Nur der Eigentümer darf den Status von Telegram-Nachrichten ändern.","只有所有者可以更改 Telegram 消息状态。"],
"در حال جست‌وجو در بایگانی…":["Searching the archive…","Buscando en el archivo…","Recherche dans les archives…","Archiv wird durchsucht…","正在搜索归档…"],
"بازخورد سایت":["Website feedback","Comentarios del sitio web","Retours sur le site","Website-Feedback","网站反馈"],
"ربات تلگرام":["Telegram bot","Bot de Telegram","Bot Telegram","Telegram-Bot","Telegram 机器人"],
"بارگذاری بایگانی انجام نشد:":["Could not load the archive:","No se pudo cargar el archivo:","Impossible de charger les archives :","Archiv konnte nicht geladen werden:","无法加载归档："],
"در حال دریافت آمار و گزارش‌ها…":["Loading statistics and reports…","Cargando estadísticas e informes…","Chargement des statistiques et des rapports…","Statistiken und Berichte werden geladen…","正在获取统计数据和报告…"],
"نقش مالک توسط دیتابیس تأیید شد.":["Owner role verified by the database.","Rol de propietario verificado por la base de datos.","Rôle de propriétaire vérifié par la base de données.","Eigentümerrolle von der Datenbank bestätigt.","数据库已验证所有者角色。"],
"نقش مدیر توسط دیتابیس تأیید شد.":["Admin role verified by the database.","Rol de administrador verificado por la base de datos.","Rôle administrateur vérifié par la base de données.","Administratorrolle von der Datenbank bestätigt.","数据库已验证管理员角色。"],
"حساب فعلی دسترسی مدیریت ندارد.":["The current account does not have admin access.","La cuenta actual no tiene acceso de administrador.","Le compte actuel ne dispose pas d’un accès administrateur.","Das aktuelle Konto hat keinen Administratorzugriff.","当前账户没有管理员权限。"],
"عامل نیمه‌کاره پس از پاک‌سازی سرور هنوز در فهرست احراز هویت دیده می‌شود؛ ساخت عامل جدید متوقف شد.":["An incomplete factor is still listed in authentication after server cleanup; creating a new factor was stopped.","Un factor incompleto sigue apareciendo en la lista de autenticación después de la limpieza del servidor; se detuvo la creación de otro.","Un facteur incomplet apparaît toujours dans la liste d’authentification après le nettoyage du serveur ; la création d’un nouveau facteur a été interrompue.","Ein unvollständiger Faktor wird nach der Serverbereinigung weiterhin in der Authentifizierung aufgeführt; das Erstellen eines neuen Faktors wurde gestoppt.","服务器清理后，身份验证列表中仍存在未完成的验证因子；已停止创建新因子。"],
"یک عامل تأییدشده از قبل فعال است؛ برای جلوگیری از قفل‌شدن حساب، عامل دیگری ساخته نشد.":["A verified factor is already active; another was not created to avoid locking the account.","Ya hay un factor verificado activo; no se creó otro para evitar bloquear la cuenta.","Un facteur vérifié est déjà actif ; aucun autre n’a été créé afin d’éviter le verrouillage du compte.","Ein verifizierter Faktor ist bereits aktiv; ein weiterer wurde nicht erstellt, um eine Kontosperre zu vermeiden.","已有已验证的因子处于启用状态；为避免账户被锁定，未创建另一个因子。"],
"عامل قبلی هنوز وجود دارد؛ ساخت مجدد متوقف شد تا عامل تکراری ایجاد نشود.":["The previous factor still exists; setup was stopped to prevent a duplicate.","El factor anterior sigue existiendo; se detuvo la configuración para evitar duplicados.","Le facteur précédent existe toujours ; la configuration a été interrompue pour éviter un doublon.","Der vorherige Faktor ist noch vorhanden; die Einrichtung wurde gestoppt, um ein Duplikat zu vermeiden.","之前的验证因子仍然存在；已停止重新创建，以避免重复。"],
"QR تازه ساخته شد؛ آن را اسکن و کد را همین‌جا وارد کن.":["A new QR code was created; scan it and enter the code here.","Se creó un nuevo código QR; escanéalo e introduce aquí el código.","Un nouveau code QR a été créé ; scannez-le et saisissez le code ici.","Ein neuer QR-Code wurde erstellt; scanne ihn und gib den Code hier ein.","已生成新的二维码；请扫描并在此输入验证码。"],
"کد شش‌رقمی معتبر وارد کن.":["Enter a valid six-digit code.","Introduce un código válido de seis dígitos.","Saisissez un code valide à six chiffres.","Gib einen gültigen sechsstelligen Code ein.","请输入有效的六位验证码。"],
"اتصال امن به سرور برقرار نیست؛ صفحه را تازه‌سازی کن.":["Secure server connection is unavailable; refresh the page.","No hay conexión segura con el servidor; actualiza la página.","La connexion sécurisée au serveur est indisponible ; actualisez la page.","Sichere Serververbindung nicht verfügbar; aktualisiere die Seite.","安全服务器连接不可用；请刷新页面。"],
"درخواست تأیید تازه از سرور دریافت نشد؛ دوباره تلاش کن.":["A fresh verification request was not received from the server; try again.","No se recibió una nueva solicitud de verificación del servidor; inténtalo de nuevo.","Aucune nouvelle demande de vérification n’a été reçue du serveur ; réessayez.","Keine neue Verifizierungsanfrage vom Server erhalten; versuche es erneut.","未收到服务器发来的新验证请求；请重试。"],
"تأیید MFA ثبت شد، اما مجوز ابزارهای حساس تأیید نشد. صفحه را تازه‌سازی کن.":["MFA was recorded, but authorization for sensitive tools was not confirmed. Refresh the page.","Se registró MFA, pero no se confirmó la autorización para herramientas sensibles. Actualiza la página.","La MFA a été enregistrée, mais l’autorisation des outils sensibles n’a pas été confirmée. Actualisez la page.","MFA wurde erfasst, aber die Berechtigung für sensible Werkzeuge wurde nicht bestätigt. Aktualisiere die Seite.","已记录 MFA，但未确认敏感工具的授权。请刷新页面。"],
"نشست برای ابزارهای حساس تأیید شده است.":["Session verified for sensitive tools.","Sesión verificada para herramientas sensibles.","Session vérifiée pour les outils sensibles.","Sitzung für sensible Werkzeuge bestätigt.","敏感工具会话已验证。"],
"تأیید شد؛ پنل در حال بازشدن است.":["Verified; the panel is opening.","Verificado; el panel se está abriendo.","Vérifié ; le panneau s’ouvre.","Bestätigt; das Bedienfeld wird geöffnet.","已验证；正在打开面板。"],
"دلیل اخطار را بنویس:":["Enter the reason for the warning:","Escribe el motivo de la advertencia:","Indiquez le motif de l’avertissement :","Gib den Grund für die Verwarnung ein:","请输入警告原因："],
"دلیل محرومیت ۲۴ ساعته را بنویس:":["Enter the reason for the 24-hour suspension:","Escribe el motivo de la suspensión de 24 horas:","Indiquez le motif de la suspension de 24 heures :","Gib den Grund für die 24-Stunden-Sperre ein:","请输入 24 小时暂停的原因："],
"دلیل رفع محرومیت را بنویس:":["Enter the reason for lifting the suspension:","Escribe el motivo para levantar la suspensión:","Indiquez le motif de la levée de suspension :","Gib den Grund für die Aufhebung der Sperre ein:","请输入解除暂停的原因："],
"اقدام مدیریتی در سرور ثبت شد و وضعیت حساب به‌روزرسانی شد.":["The moderation action was recorded on the server and the account status was updated.","La acción de moderación se registró en el servidor y se actualizó el estado de la cuenta.","L’action de modération a été enregistrée sur le serveur et le statut du compte a été mis à jour.","Die Moderationsmaßnahme wurde auf dem Server erfasst und der Kontostatus aktualisiert.","管理操作已记录到服务器，账户状态已更新。"],
"بازیابی نشست کامل نشد؛ اتصال را بررسی کن و دوباره تلاش کن.":["Session recovery did not finish; check the connection and try again.","La recuperación de la sesión no terminó; comprueba la conexión e inténtalo de nuevo.","La récupération de session n’a pas abouti ; vérifiez la connexion et réessayez.","Sitzungswiederherstellung nicht abgeschlossen; überprüfe die Verbindung und versuche es erneut.","会话恢复未完成；请检查连接后重试。"],
"یک ماهه":["One month","Un mes","Un mois","Ein Monat","一个月"],
"سه ماهه":["Three months","Tres meses","Trois mois","Drei Monate","三个月"],
"شش ماهه":["Six months","Seis meses","Six mois","Sechs Monate","六个月"],
"یک ساله":["One year","Un año","Un an","Ein Jahr","一年"],
"در انتظار پرداخت":["Awaiting payment","Pendiente de pago","En attente de paiement","Zahlung ausstehend","等待付款"],
"در انتظار بررسی مدیر":["Awaiting admin review","Pendiente de revisión del administrador","En attente de vérification par l’administrateur","Wartet auf Administratorprüfung","等待管理员审核"],
"تأیید و فعال‌شده":["Approved and active","Aprobado y activo","Approuvé et actif","Genehmigt und aktiv","已批准并启用"],
"منقضی‌شده؛ امکان ثبت سفارش جدید وجود دارد":["Expired; a new order can be placed","Caducado; puedes realizar un nuevo pedido","Expiré ; une nouvelle commande est possible","Abgelaufen; eine neue Bestellung ist möglich","已过期；可以创建新订单"],
"انتقال کارت‌به‌کارت":["Card-to-card transfer","Transferencia entre tarjetas","Virement de carte à carte","Kartenüberweisung","银行卡转账"],
"اطلاعات پرداخت بارگذاری نشد:":["Could not load payment information:","No se pudo cargar la información de pago:","Impossible de charger les informations de paiement :","Zahlungsinformationen konnten nicht geladen werden:","无法加载付款信息："],
"رسید ثبت شده و سفارش در انتظار بررسی مدیر است.":["Receipt submitted; the order is awaiting admin review.","Comprobante enviado; el pedido está pendiente de revisión del administrador.","Reçu envoyé ; la commande est en attente de vérification par l’administrateur.","Beleg eingereicht; die Bestellung wartet auf Administratorprüfung.","收据已提交；订单等待管理员审核。"],
"سفارش در انتظار پرداخت است.":["Order is awaiting payment.","El pedido está pendiente de pago.","La commande est en attente de paiement.","Bestellung wartet auf Zahlung.","订单等待付款。"],
"این سفارش دیگر قابل ادامه نیست. فهرست را تازه‌سازی کن.":["This order can no longer be continued. Refresh the list.","Este pedido ya no se puede continuar. Actualiza la lista.","Cette commande ne peut plus être poursuivie. Actualisez la liste.","Diese Bestellung kann nicht mehr fortgesetzt werden. Aktualisiere die Liste.","此订单无法继续。请刷新列表。"],
"مهلت این سفارش تمام شده است. سفارش قبلی هنگام ساخت سفارش تازه به‌صورت امن منقضی می‌شود.":["This order has expired. The previous order is securely expired when a new order is created.","El plazo de este pedido ha terminado. El pedido anterior caduca de forma segura al crear uno nuevo.","Le délai de cette commande est écoulé. L’ancienne commande expire de manière sécurisée lors de la création d’une nouvelle.","Diese Bestellung ist abgelaufen. Die vorherige Bestellung läuft beim Erstellen einer neuen sicher ab.","此订单已过期。创建新订单时，旧订单会安全失效。"],
"سفارش بارگذاری نشد.":["Could not load the order.","No se pudo cargar el pedido.","Impossible de charger la commande.","Bestellung konnte nicht geladen werden.","无法加载订单。"],
"پلن معتبر نیست.":["Invalid plan.","El plan no es válido.","Forfait invalide.","Ungültiger Tarif.","方案无效。"],
"سفارش ایجاد نشد.":["Order was not created.","No se creó el pedido.","La commande n’a pas été créée.","Bestellung wurde nicht erstellt.","订单未创建。"],
"ثبت سفارش انجام نشد.":["Could not submit the order.","No se pudo enviar el pedido.","Impossible de soumettre la commande.","Bestellung konnte nicht aufgegeben werden.","订单提交失败。"],
"سفارش فعالی انتخاب نشده است.":["No active order is selected.","No se ha seleccionado ningún pedido activo.","Aucune commande active n’est sélectionnée.","Keine aktive Bestellung ausgewählt.","未选择有效订单。"],
"تصویر رسید را انتخاب کن.":["Choose a receipt image.","Selecciona una imagen del comprobante.","Choisissez une image du reçu.","Wähle ein Belegbild aus.","请选择收据图片。"],
"فقط تصویر PNG/JPG/WEBP تا حداکثر ۵ مگابایت مجاز است.":["Only PNG, JPG, or WebP images up to 5 MB are allowed.","Solo se permiten imágenes PNG, JPG o WebP de hasta 5 MB.","Seules les images PNG, JPG ou WebP jusqu’à 5 Mo sont autorisées.","Nur PNG-, JPG- oder WebP-Bilder bis 5 MB sind zulässig.","仅允许上传不超过 5 MB 的 PNG、JPG 或 WebP 图片。"],
"کد پیگیری معتبر را وارد کن.":["Enter a valid tracking code.","Introduce un código de seguimiento válido.","Saisissez un code de suivi valide.","Gib einen gültigen Tracking-Code ein.","请输入有效的跟踪代码。"],
"در حال بارگذاری امن رسید…":["Uploading receipt securely…","Subiendo el comprobante de forma segura…","Téléversement sécurisé du reçu…","Beleg wird sicher hochgeladen…","正在安全上传收据…"],
"رسید ثبت شد و سفارش در صف بررسی قرار گرفت. Plus هنوز فعال نشده است.":["Receipt submitted and order queued for review. Plus is not active yet.","Comprobante enviado y pedido en cola de revisión. Plus aún no está activo.","Reçu envoyé et commande mise en attente de vérification. Plus n’est pas encore actif.","Beleg eingereicht und Bestellung zur Prüfung vorgemerkt. Plus ist noch nicht aktiv.","收据已提交，订单已进入审核队列。Plus 尚未激活。"],
"ادامه سفارش":["Continue order","Continuar pedido","Continuer la commande","Bestellung fortsetzen","继续订单"],
"بارگذاری سفارش‌ها ناموفق بود.":["Could not load orders.","No se pudieron cargar los pedidos.","Impossible de charger les commandes.","Bestellungen konnten nicht geladen werden.","无法加载订单。"],
"وضعیت حساب: برای بررسی وارد حساب شو.":["Account status: sign in to check.","Estado de la cuenta: inicia sesión para comprobarlo.","Statut du compte : connectez-vous pour vérifier.","Kontostatus: Melde dich zur Prüfung an.","账户状态：请登录查看。"],
"تنظیمات ذخیره شد؛ سفارش‌گیری همچنان خاموش است.":["Settings saved; order intake remains disabled.","Configuración guardada; la recepción de pedidos sigue desactivada.","Paramètres enregistrés ; la prise de commandes reste désactivée.","Einstellungen gespeichert; Bestellannahme bleibt deaktiviert.","设置已保存；订单接收仍处于关闭状态。"],
"سفارش فعالی برای بررسی وجود ندارد.":["There are no active orders to review.","No hay pedidos activos para revisar.","Aucune commande active à examiner.","Keine aktiven Bestellungen zur Prüfung vorhanden.","没有待审核的有效订单。"],
"رد سفارش":["Reject order","Rechazar pedido","Rejeter la commande","Bestellung ablehnen","拒绝订单"],
"فقط پس از تطبیق واقعی تراکنش با گردش حساب، Plus فعال شود. تأیید می‌کنی؟":["Activate Plus only after the transaction is verified against the account statement. Confirm?","Activa Plus solo después de verificar la transacción con el extracto. ¿Confirmas?","Activez Plus uniquement après vérification de la transaction sur le relevé. Confirmez-vous ?","Plus erst aktivieren, wenn die Transaktion mit dem Kontoauszug abgeglichen wurde. Bestätigen?","仅在交易与账户流水核对无误后才激活 Plus。确认吗？"],
"این سفارش رد شود؟":["Reject this order?","¿Rechazar este pedido?","Rejeter cette commande ?","Diese Bestellung ablehnen?","是否拒绝此订单？"],
"فقط مالک اجازه بررسی سفارش‌ها را دارد.":["Only the owner can review orders.","Solo el propietario puede revisar los pedidos.","Seul le propriétaire peut examiner les commandes.","Nur der Eigentümer darf Bestellungen prüfen.","只有所有者可以审核订单。"],
"وضعیت سفارش به‌روزرسانی شد.":["Order status updated.","Estado del pedido actualizado.","Statut de la commande mis à jour.","Bestellstatus aktualisiert.","订单状态已更新。"],
"مدیر: فقط مشاهده وضعیت؛ فعال‌سازی و خاموش‌کردن در اختیار مالک است.":["Admin: view status only; enabling and disabling are owner-only.","Administrador: solo puede ver el estado; activar y desactivar es exclusivo del propietario.","Administrateur : consultation du statut uniquement ; l’activation et la désactivation sont réservées au propriétaire.","Administrator: Status nur anzeigen; Aktivierung und Deaktivierung sind dem Eigentümer vorbehalten.","管理员：仅可查看状态；启用和关闭仅限所有者。"],
"حالت امن فعال است تا":["Safe mode is active until","El modo seguro está activo hasta","Le mode sécurisé est actif jusqu’à","Der abgesicherte Modus ist aktiv bis","安全模式将持续启用至"],
"زمان پایان نامشخص":["End time unknown","Hora de finalización desconocida","Heure de fin inconnue","Endzeit unbekannt","结束时间未知"],
"وضعیت حالت امن دریافت نشد:":["Could not retrieve safe-mode status:","No se pudo obtener el estado del modo seguro:","Impossible de récupérer l’état du mode sécurisé :","Status des abgesicherten Modus konnte nicht abgerufen werden:","无法获取安全模式状态："],
"فقط مالک سامانه می‌تواند حالت امن را تغییر دهد.":["Only the system owner can change safe mode.","Solo el propietario del sistema puede cambiar el modo seguro.","Seul le propriétaire du système peut modifier le mode sécurisé.","Nur der Systeminhaber kann den abgesicherten Modus ändern.","只有系统所有者可以更改安全模式。"],
"حالت امن فعال شود؟ دسترسی عمومی موقتاً محدود می‌شود و حداکثر پس از پنج ساعت خودکار بازمی‌گردد.":["Enable safe mode? Public access will be temporarily limited and will automatically return after at most five hours.","¿Activar el modo seguro? El acceso público se limitará temporalmente y se restablecerá automáticamente en un máximo de cinco horas.","Activer le mode sécurisé ? L’accès public sera temporairement limité et rétabli automatiquement au bout de cinq heures maximum.","Abgesicherten Modus aktivieren? Der öffentliche Zugriff wird vorübergehend eingeschränkt und spätestens nach fünf Stunden automatisch wiederhergestellt.","是否启用安全模式？公共访问将暂时受限，并会在最多五小时后自动恢复。"],
"حالت امن خاموش و دسترسی عادی کاربران بازگردانده شود؟":["Turn off safe mode and restore normal user access?","¿Desactivar el modo seguro y restaurar el acceso normal de los usuarios?","Désactiver le mode sécurisé et rétablir l’accès normal des utilisateurs ?","Abgesicherten Modus deaktivieren und normalen Benutzerzugriff wiederherstellen?","是否关闭安全模式并恢复用户正常访问？"],
"سرور تغییر حالت امن را تأیید نکرد.":["The server did not confirm the safe-mode change.","El servidor no confirmó el cambio del modo seguro.","Le serveur n’a pas confirmé le changement du mode sécurisé.","Der Server hat die Änderung des abgesicherten Modus nicht bestätigt.","服务器未确认安全模式更改。"],
"حالت امن فعال شد.":["Safe mode enabled.","Modo seguro activado.","Mode sécurisé activé.","Abgesicherter Modus aktiviert.","安全模式已启用。"],
"حالت عادی بازگردانده شد.":["Normal mode restored.","Modo normal restaurado.","Mode normal rétabli.","Normalmodus wiederhergestellt.","已恢复正常模式。"],
"تغییر حالت امن ناموفق بود:":["Safe-mode change failed:","No se pudo cambiar el modo seguro:","Échec du changement du mode sécurisé :","Änderung des abgesicherten Modus fehlgeschlagen:","安全模式更改失败："],
"بررسی امنیت حساب مالک ناموفق بود؛ دسترسی مالک تا تأیید سرور بسته ماند.":["Owner account security check failed; owner access remained locked until server verification.","Falló la comprobación de seguridad de la cuenta del propietario; el acceso permaneció bloqueado hasta la verificación del servidor.","Échec du contrôle de sécurité du compte propriétaire ; l’accès est resté verrouillé jusqu’à la vérification du serveur.","Sicherheitsprüfung des Eigentümerkontos fehlgeschlagen; der Zugriff blieb bis zur Serverbestätigung gesperrt.","所有者账户安全检查失败；在服务器验证前，所有者访问权限保持锁定。"],
"ابتدا با حساب آنلاین وارد شو.":["Sign in with your online account first.","Inicia sesión primero con tu cuenta en línea.","Connectez-vous d’abord avec votre compte en ligne.","Melde dich zuerst mit deinem Onlinekonto an.","请先使用在线账户登录。"],
"ورود امن تأیید شد.":["Secure sign-in verified.","Inicio de sesión seguro verificado.","Connexion sécurisée vérifiée.","Sichere Anmeldung bestätigt.","安全登录已验证。"],
"ورود ناموفق":["Sign-in failed","Inicio de sesión fallido","Échec de la connexion","Anmeldung fehlgeschlagen","登录失败"],
"جستجوی نام یا دستگاه…":["Search name or device…","Buscar nombre o dispositivo…","Rechercher un nom ou un appareil…","Name oder Gerät suchen…","搜索名称或设备…"],
"حرکت: روشن":["Motion: on","Movimiento: activado","Mouvement : activé","Bewegung: ein","动效：开启"],
"حرکت: خاموش":["Motion: off","Movimiento: desactivado","Mouvement : désactivé","Bewegung: aus","动效：关闭"],
"مدل قابل‌تشخیص نیست":["Model not recognized","Modelo no reconocido","Modèle non reconnu","Modell nicht erkannt","无法识别型号"],
"ارزیابی اولیه":["Initial assessment","Evaluación inicial","Évaluation initiale","Erste Bewertung","初步评估"],
"در حال تشخیص":["Detecting…","Detectando…","Détection…","Wird erkannt…","正在检测…"],
"سطح عملکرد فعلی:":["Current performance level:","Nivel de rendimiento actual:","Niveau de performance actuel :","Aktuelle Leistungsstufe:","当前性能等级："],
"✓ ذخیره شد":["✓ Saved","✓ Guardado","✓ Enregistré","✓ Gespeichert","✓ 已保存"],
"💾 ذخیره تنظیمات استودیو":["💾 Save studio settings","💾 Guardar ajustes del estudio","💾 Enregistrer les paramètres du studio","💾 Studio-Einstellungen speichern","💾 保存工作室设置"],
"خاموش یا روشن کردن افکت‌های تزئینی":["Turn decorative effects on or off","Activar o desactivar efectos decorativos","Activer ou désactiver les effets décoratifs","Dekorative Effekte ein- oder ausschalten","开启或关闭装饰效果"],
"ناوبری سریع PlayVault":["PlayVault quick navigation","Navegación rápida de PlayVault","Navigation rapide PlayVault","PlayVault-Schnellnavigation","PlayVault 快速导航"],
"◌ افکت‌ها خاموش":["◌ Effects off","◌ Efectos desactivados","◌ Effets désactivés","◌ Effekte aus","◌ 特效关闭"],
"✨ افکت‌ها":["✨ Effects","✨ Efectos","✨ Effets","✨ Effekte","✨ 特效"],
"خانه / ورود":["Home / Sign in","Inicio / Iniciar sesión","Accueil / Connexion","Startseite / Anmeldung","首页 / 登录"],
"حساب کاربری":["User account","Cuenta de usuario","Compte utilisateur","Benutzerkonto","用户账户"],
"بازی‌های بیشتر":["More games","Más juegos","Plus de jeux","Weitere Spiele","更多游戏"],
"اطلاعات و تجربه بازی":["Game information and experience","Información y experiencia de juego","Informations et expérience de jeu","Spielinformationen und Spielerlebnis","游戏信息与体验"],
"در کتابخانه PlayVault.":["In the PlayVault library.","En la biblioteca de PlayVault.","Dans la bibliothèque PlayVault.","In der PlayVault-Bibliothek.","在 PlayVault 游戏库中。"],
"اتصال اینترنت دستگاه برقرار نیست.":["The device is not connected to the internet.","El dispositivo no está conectado a Internet.","L’appareil n’est pas connecté à Internet.","Das Gerät ist nicht mit dem Internet verbunden.","设备未连接互联网。"],
"اتصال به Supabase موفق بود. کاتالوگ این نسخه:":["Supabase connection successful. This version's catalog:","Conexión con Supabase correcta. Catálogo de esta versión:","Connexion à Supabase réussie. Catalogue de cette version :","Supabase-Verbindung erfolgreich. Katalog dieser Version:","Supabase 连接成功。此版本目录："],
"آخرین بررسی:":["Last checked:","Última comprobación:","Dernière vérification :","Zuletzt geprüft:","上次检查："],
"اسکن دوباره":["Scan again","Volver a escanear","Analyser à nouveau","Erneut scannen","重新扫描"],
"اینترنت وصل شد؛ برای شمارش تازه، اسکن را دستی اجرا کن.":["Internet connected; run a manual scan for an updated count.","Internet conectado; ejecuta un análisis manual para actualizar el recuento.","Internet connecté ; lancez une analyse manuelle pour actualiser le nombre.","Internet verbunden; starte einen manuellen Scan für eine aktuelle Zählung.","网络已连接；如需更新数量，请手动扫描。"],
"جستجوی بازی":["Search games","Buscar juegos","Rechercher des jeux","Spiele suchen","搜索游戏"],
"دستگاه تشخیص‌داده‌شده:":["Detected device:","Dispositivo detectado:","Appareil détecté :","Erkanntes Gerät:","检测到的设备："],
"کپی در این مرورگر در دسترس نیست.":["Copy is unavailable in this browser.","La copia no está disponible en este navegador.","La copie n’est pas disponible dans ce navigateur.","Kopieren ist in diesem Browser nicht verfügbar.","此浏览器不支持复制。"],
"سلام! من PlayVault AI هستم. می‌توانی سؤال بپرسی، تصویر یا فایل بفرستی، از وب جست‌وجو کنی یا با صدا صحبت کنی.":["Hi! I'm PlayVault AI. You can ask questions, send an image or file, search the web, or speak using voice.","¡Hola! Soy PlayVault AI. Puedes hacer preguntas, enviar una imagen o archivo, buscar en la web o hablar por voz.","Bonjour ! Je suis PlayVault AI. Vous pouvez poser des questions, envoyer une image ou un fichier, effectuer une recherche sur le Web ou parler à voix haute.","Hallo! Ich bin PlayVault AI. Du kannst Fragen stellen, ein Bild oder eine Datei senden, im Web suchen oder per Sprache sprechen.","你好！我是 PlayVault AI。你可以提问、发送图片或文件、搜索网页，或使用语音交流。"],
"هنوز گفت‌وگویی ذخیره نشده است.":["No conversations have been saved yet.","Todavía no se ha guardado ninguna conversación.","Aucune conversation n’a encore été enregistrée.","Bisher wurden keine Unterhaltungen gespeichert.","尚未保存任何对话。"],
"نام جدید گفت‌وگو:":["New conversation name:","Nuevo nombre de conversación:","Nouveau nom de conversation :","Neuer Unterhaltungsname:","新对话名称："],
"این گفت‌وگو و پیام‌هایش حذف شود؟":["Delete this conversation and its messages?","¿Eliminar esta conversación y sus mensajes?","Supprimer cette conversation et ses messages ?","Diese Unterhaltung und ihre Nachrichten löschen?","是否删除此对话及其消息？"],
"حذف گفت‌وگو انجام نشد.":["Could not delete the conversation.","No se pudo eliminar la conversación.","Impossible de supprimer la conversation.","Unterhaltung konnte nicht gelöscht werden.","无法删除对话。"],
"بارگذاری تاریخچه انجام نشد.":["Could not load history.","No se pudo cargar el historial.","Impossible de charger l’historique.","Verlauf konnte nicht geladen werden.","无法加载历史记录。"],
"در حال بازکردن گفت‌وگوی انتخاب‌شده…":["Opening selected conversation…","Abriendo la conversación seleccionada…","Ouverture de la conversation sélectionnée…","Ausgewählte Unterhaltung wird geöffnet…","正在打开所选对话…"],
"گفت‌وگوی انتخاب‌شده از سرور دریافت نشد.":["The selected conversation was not returned by the server.","El servidor no devolvió la conversación seleccionada.","La conversation sélectionnée n’a pas été renvoyée par le serveur.","Die ausgewählte Unterhaltung wurde vom Server nicht zurückgegeben.","服务器未返回所选对话。"],
"پیام‌های این گفت‌وگو در پاسخ سرور وجود ندارند.":["The server response does not contain messages for this conversation.","La respuesta del servidor no contiene mensajes de esta conversación.","La réponse du serveur ne contient pas les messages de cette conversation.","Die Serverantwort enthält keine Nachrichten für diese Unterhaltung.","服务器响应中不包含此对话的消息。"],
"گفت‌وگو بارگذاری شد؛ برای جابه‌جایی، گفت‌وگوی دیگری را از همین فهرست انتخاب کن.":["Conversation loaded; select another conversation from this list to switch.","Conversación cargada; selecciona otra de esta lista para cambiar.","Conversation chargée ; sélectionnez une autre conversation dans cette liste pour changer.","Unterhaltung geladen; wähle zum Wechseln eine andere Unterhaltung aus dieser Liste.","对话已加载；如需切换，请从此列表中选择另一个对话。"],
"خواندن حافظه انجام نشد.":["Could not read memory.","No se pudo leer la memoria.","Impossible de lire la mémoire.","Speicher konnte nicht gelesen werden.","无法读取记忆。"],
"حافظه ذخیره و فعال شد.":["Memory saved and enabled.","Memoria guardada y activada.","Mémoire enregistrée et activée.","Speicher gespeichert und aktiviert.","记忆已保存并启用。"],
"حافظه غیرفعال شد و متن آن پاک شد.":["Memory disabled and its text cleared.","Memoria desactivada y su texto borrado.","Mémoire désactivée et son texte effacé.","Speicher deaktiviert und sein Text gelöscht.","记忆已停用，其内容已清除。"],
"متن قابل‌خواندنی در این پیام پیدا نشد.":["No readable text was found in this message.","No se encontró texto legible en este mensaje.","Aucun texte lisible n’a été trouvé dans ce message.","In dieser Nachricht wurde kein lesbarer Text gefunden.","此消息中未找到可读文本。"],
"در حال آماده‌سازی صدای خواندن…":["Preparing read-aloud audio…","Preparando audio de lectura…","Préparation de la lecture audio…","Vorleseaudio wird vorbereitet…","正在准备朗读音频…"],
"در حال خواندن با صدای فارسی…":["Reading aloud in Persian…","Leyendo en persa…","Lecture en persan…","Vorlesen auf Persisch…","正在使用波斯语朗读…"],
"صدای فارسی پیدا نشد؛ تلاش با زبان فارسی دستگاه…":["Persian voice not found; trying the device's Persian language…","No se encontró una voz persa; probando el idioma persa del dispositivo…","Voix persane introuvable ; essai avec la langue persane de l’appareil…","Keine persische Stimme gefunden; versuche die persische Gerätesprache…","未找到波斯语语音；正在尝试设备的波斯语语言设置…"],
"خواندن پیام تمام شد.":["Finished reading the message.","Terminó la lectura del mensaje.","Lecture du message terminée.","Nachricht vorgelesen.","消息朗读完毕。"],
"در حال خواندن پیام…":["Reading message…","Leyendo el mensaje…","Lecture du message…","Nachricht wird vorgelesen…","正在朗读消息…"],
"موتور گفتار دستگاه نتوانست خواندن را شروع کند.":["The device speech engine could not start reading.","El motor de voz del dispositivo no pudo empezar a leer.","Le moteur vocal de l’appareil n’a pas pu commencer la lecture.","Die Sprachausgabe des Geräts konnte das Vorlesen nicht starten.","设备语音引擎无法开始朗读。"],
"شروع بلندخوانی ناموفق بود:":["Could not start read aloud:","No se pudo iniciar la lectura en voz alta:","Impossible de démarrer la lecture à voix haute :","Vorlesen konnte nicht gestartet werden:","无法启动朗读："],
"تصویر آماده ارسال":["Image ready to send","Imagen lista para enviar","Image prête à envoyer","Bild zum Senden bereit","图片已准备好发送"],
"حجم فایل باید حداکثر ۶ مگابایت باشد.":["File size must be 6 MB or less.","El archivo debe tener un máximo de 6 MB.","Le fichier doit faire 6 Mo maximum.","Die Datei darf höchstens 6 MB groß sein.","文件大小不得超过 6 MB。"],
"این نوع فایل پشتیبانی نمی‌شود. PDF، DOCX، TXT، MD، CSV یا JSON انتخاب کن.":["This file type is not supported. Choose PDF, DOCX, TXT, MD, CSV, or JSON.","Este tipo de archivo no es compatible. Elige PDF, DOCX, TXT, MD, CSV o JSON.","Ce type de fichier n’est pas pris en charge. Choisissez PDF, DOCX, TXT, MD, CSV ou JSON.","Dieser Dateityp wird nicht unterstützt. Wähle PDF, DOCX, TXT, MD, CSV oder JSON.","不支持此文件类型。请选择 PDF、DOCX、TXT、MD、CSV 或 JSON。"],
"فقط PNG، JPG و WebP پشتیبانی می‌شوند.":["Only PNG, JPG, and WebP are supported.","Solo se admiten PNG, JPG y WebP.","Seuls PNG, JPG et WebP sont pris en charge.","Nur PNG, JPG und WebP werden unterstützt.","仅支持 PNG、JPG 和 WebP。"],
"حجم تصویر باید حداکثر ۴ مگابایت باشد.":["Image size must be 4 MB or less.","La imagen debe tener un máximo de 4 MB.","L’image doit faire 4 Mo maximum.","Das Bild darf höchstens 4 MB groß sein.","图片大小不得超过 4 MB。"],
"درخواست از سمت رابط متوقف شد. ممکن است پردازش سمت سرور فوراً متوقف نشود.":["The request was stopped in the interface. Server-side processing may not stop immediately.","La solicitud se detuvo desde la interfaz. El procesamiento del servidor puede no detenerse inmediatamente.","La demande a été arrêtée depuis l’interface. Le traitement côté serveur peut ne pas s’arrêter immédiatement.","Die Anfrage wurde in der Oberfläche gestoppt. Die serverseitige Verarbeitung endet möglicherweise nicht sofort.","请求已在界面中停止。服务器端处理可能不会立即停止。"],
"در حال استخراج متن فایل…":["Extracting file text…","Extrayendo el texto del archivo…","Extraction du texte du fichier…","Dateitext wird extrahiert…","正在提取文件文本…"],
"فایل آماده تحلیل است؛ پرسشت را بنویس.":["File is ready for analysis; enter your question.","El archivo está listo para analizar; escribe tu pregunta.","Le fichier est prêt à être analysé ; saisissez votre question.","Datei ist analys bereit; gib deine Frage ein.","文件已准备好分析；请输入你的问题。"],
"خواندن فایل انجام نشد.":["Could not read the file.","No se pudo leer el archivo.","Impossible de lire le fichier.","Datei konnte nicht gelesen werden.","无法读取文件。"],
"تصویر آماده تحلیل است؛ پرسشت را بنویس.":["Image is ready for analysis; enter your question.","La imagen está lista para analizar; escribe tu pregunta.","L’image est prête à être analysée ; saisissez votre question.","Bild ist analys bereit; gib deine Frage ein.","图片已准备好分析；请输入你的问题。"],
"خواندن تصویر انجام نشد.":["Could not read the image.","No se pudo leer la imagen.","Impossible de lire l’image.","Bild konnte nicht gelesen werden.","无法读取图片。"],
"↓ نمایش سه پیام بعدی":["↓ Show the next three messages","↓ Mostrar los tres mensajes siguientes","↓ Afficher les trois messages suivants","↓ Die nächsten drei Nachrichten anzeigen","↓ 显示接下来的三条消息"],
"🎯 مجموعه‌دار":["🎯 Collector","🎯 Coleccionista","🎯 Collectionneur","🎯 Sammler","🎯 收藏家"],
"👥 اجتماعی":["👥 Social","👥 Social","👥 Social","👥 Sozial","👥 社交"],
"🧑‍🤝‍🧑 شبکه‌ساز":["🧑‍🤝‍🧑 Networker","🧑‍🤝‍🧑 Conector","🧑‍🤝‍🧑 Créateur de réseau","🧑‍🤝‍🧑 Netzwerker","🧑‍🤝‍🧑 社交达人"],
"🤝 هم‌تیمی‌یاب":["🤝 Teammate finder","🤝 Buscador de compañeros","🤝 Recherche de coéquipiers","🤝 Teamkameraden-Finder","🤝 队友寻找者"],
"/ ۱۰٬۰۰۰ XP":["/ 10,000 XP","/ 10.000 XP","/ 10 000 XP","/ 10.000 XP","/ 10,000 XP"]
});


Object.assign(rows,{
"اتصال Supabase آماده نیست؛ اینترنت و بارگذاری کتابخانه را بررسی کن.":["Supabase is not ready; check your internet connection and library loading.","Supabase no está listo; comprueba tu conexión a Internet y la carga de la biblioteca.","Supabase n’est pas prêt ; vérifiez votre connexion Internet et le chargement de la bibliothèque.","Supabase ist nicht bereit; überprüfe deine Internetverbindung und das Laden der Bibliothek.","Supabase 尚未就绪；请检查网络连接和库加载情况。"],
"درخواست خیلی سریع شناسایی شد؛ چند لحظه صبر کن و دوباره تلاش کن.":["A request was detected as too fast; wait a moment and try again.","Se detectó una solicitud demasiado rápida; espera un momento e inténtalo de nuevo.","Une requête trop rapide a été détectée ; patientez un instant puis réessayez.","Eine zu schnelle Anfrage wurde erkannt; warte kurz und versuche es erneut.","检测到请求过快；请稍等片刻再试。"],
"اتصال Supabase در دسترس نیست یا کتابخانه بارگذاری نشده است.":["Supabase is unavailable or its library has not loaded.","Supabase no está disponible o su biblioteca no se ha cargado.","Supabase est indisponible ou sa bibliothèque n’a pas été chargée.","Supabase ist nicht verfügbar oder seine Bibliothek wurde nicht geladen.","Supabase 不可用或其库尚未加载。"],
"اتصال Supabase در دسترس نیست؛ اینترنت را بررسی کن.":["Supabase is unavailable; check your internet connection.","Supabase no está disponible; comprueba tu conexión a Internet.","Supabase est indisponible ; vérifiez votre connexion Internet.","Supabase ist nicht verfügbar; überprüfe deine Internetverbindung.","Supabase 不可用；请检查网络连接。"],
"اتصال Supabase تنظیم نشده است.":["Supabase connection is not configured.","La conexión de Supabase no está configurada.","La connexion Supabase n’est pas configurée.","Die Supabase-Verbindung ist nicht konfiguriert.","Supabase 连接尚未配置。"],
"دسترسی مدیر تأیید نشد یا اجرای تابع ناموفق بود:":["Admin access was not verified or the function failed:","No se verificó el acceso de administrador o falló la función:","L’accès administrateur n’a pas été vérifié ou la fonction a échoué :","Administratorzugriff wurde nicht bestätigt oder die Funktion ist fehlgeschlagen:","管理员权限未验证或函数执行失败："],
"بارگذاری بازخوردها انجام نشد:":["Could not load feedback:","No se pudieron cargar los comentarios:","Impossible de charger les retours :","Feedback konnte nicht geladen werden:","无法加载反馈："],
"عامل نیمه‌کاره از سمت سرور حذف شد؛ QR تازه ساخته شد. آن را اسکن و کد را همین‌جا وارد کن.":["The incomplete factor was removed on the server and a new QR code was created. Scan it and enter the code here.","El factor incompleto se eliminó del servidor y se creó un nuevo código QR. Escanéalo e introduce aquí el código.","Le facteur incomplet a été supprimé du serveur et un nouveau code QR a été créé. Scannez-le et saisissez le code ici.","Der unvollständige Faktor wurde auf dem Server entfernt und ein neuer QR-Code erstellt. Scanne ihn und gib den Code hier ein.","服务器已删除未完成的验证因子，并生成新的二维码。请扫描并在此输入验证码。"],
"راه‌اندازی ناموفق بود:":["Setup failed:","La configuración falló:","Échec de la configuration :","Einrichtung fehlgeschlagen:","设置失败："],
"در حال ساخت درخواست تازه و بررسی کد…":["Creating a new request and checking the code…","Creando una nueva solicitud y comprobando el código…","Création d’une nouvelle demande et vérification du code…","Neue Anfrage wird erstellt und Code überprüft…","正在创建新请求并检查验证码…"],
"تأیید انجام نشد:":["Verification failed:","La verificación falló:","Échec de la vérification :","Verifizierung fehlgeschlagen:","验证失败："],
"کد باید شش رقم باشد.":["The code must contain six digits.","El código debe tener seis dígitos.","Le code doit comporter six chiffres.","Der Code muss aus sechs Ziffern bestehen.","验证码必须为六位数字。"],
"تأیید انجام نشد.":["Verification failed.","La verificación falló.","La vérification a échoué.","Verifizierung fehlgeschlagen.","验证失败。"],
"در حال نوشتن است…":["Typing…","Está escribiendo…","Écriture en cours…","Schreibt…","正在输入…"],
"تغییر وضعیت مسدودسازی انجام نشد:":["Could not change blocking status:","No se pudo cambiar el estado del bloqueo:","Impossible de modifier l’état du blocage :","Blockierungsstatus konnte nicht geändert werden:","无法更改屏蔽状态："],
"اقدام نامعتبر است.":["Invalid action.","Acción no válida.","Action invalide.","Ungültige Aktion.","操作无效。"],
"این حساب برای ۲۴ ساعت محروم شود؟":["Suspend this account for 24 hours?","¿Suspender esta cuenta durante 24 horas?","Suspendre ce compte pendant 24 heures ?","Dieses Konto für 24 Stunden sperren?","是否暂停此账户 24 小时？"],
"محدودیت این حساب برداشته شود؟":["Remove the restriction from this account?","¿Quitar la restricción de esta cuenta?","Supprimer la restriction de ce compte ?","Die Einschränkung dieses Kontos aufheben?","是否解除此账户的限制？"],
"ثبت اقدام ناموفق بود:":["Could not record the action:","No se pudo registrar la acción:","Impossible d’enregistrer l’action :","Aktion konnte nicht erfasst werden:","无法记录操作："],
"· مدیر:":["· Admin:","· Administrador:","· Administrateur :","· Administrator:","· 管理员："],
"ذخیره انجام نشد:":["Could not save:","No se pudo guardar:","Impossible d’enregistrer :","Speichern fehlgeschlagen:","保存失败："],
"· منتظر بررسی رسید:":["· Awaiting receipt review:","· Pendiente de revisión del comprobante:","· En attente de vérification du reçu :","· Wartet auf Belegprüfung:","· 等待收据审核："],
"· درخواست خرید Plus ·":["· Plus purchase request ·","· Solicitud de compra Plus ·","· Demande d’achat Plus ·","· Plus-Kaufanfrage ·","· Plus 购买请求 ·"],
"بارگذاری صف خرید ناموفق بود:":["Could not load the purchase queue:","No se pudo cargar la cola de compras:","Impossible de charger la file d’achat :","Kaufwarteschlange konnte nicht geladen werden:","无法加载购买队列："],
"تغییر وضعیت ناموفق بود:":["Status change failed:","No se pudo cambiar el estado:","Échec du changement de statut :","Statusänderung fehlgeschlagen:","状态更改失败："],
"بارگذاری آمار ناموفق بود:":["Could not load statistics:","No se pudieron cargar las estadísticas:","Impossible de charger les statistiques :","Statistiken konnten nicht geladen werden:","无法加载统计数据："],
"مدیر · انتخاب دستی مجاز ·":["Admin · manual selection allowed ·","Administrador · selección manual permitida ·","Administrateur · sélection manuelle autorisée ·","Administrator · manuelle Auswahl zulässig ·","管理员 · 允许手动选择 ·"],
"خودکار ·":["Automatic ·","Automático ·","Automatique ·","Automatisch ·","自动 ·"],
"دستی ·":["Manual ·","Manual ·","Manuel ·","Manuell ·","手动 ·"],
"اتصال Supabase هنوز آماده نیست.":["Supabase is not ready yet.","Supabase todavía no está listo.","Supabase n’est pas encore prêt.","Supabase ist noch nicht bereit.","Supabase 尚未就绪。"],
"بازی؛ جدول آنلاین games:":["games; online games table:","juegos; tabla en línea games:","jeux ; table en ligne games :","Spiele; Online-Tabelle games:","游戏；在线 games 表："],
"تعداد دقیق کاتالوگ همین فایل":["Exact catalog count in this file","Recuento exacto del catálogo de este archivo","Nombre exact du catalogue dans ce fichier","Genaue Kataloganzahl in dieser Datei","此文件中的准确目录数量"],
"بازی است؛ اما شمارش جدول آنلاین انجام نشد:":["games; however, the online table count could not be retrieved:","juegos; sin embargo, no se pudo obtener el recuento de la tabla en línea:","jeux ; toutefois, le nombre de la table en ligne n’a pas pu être obtenu :","Spiele; die Anzahl der Online-Tabelle konnte jedoch nicht ermittelt werden:","款游戏；但无法获取在线表的数量："],
"گفت‌وگو بارگذاری نشد.":["Conversation could not be loaded.","No se pudo cargar la conversación.","La conversation n’a pas pu être chargée.","Unterhaltung konnte nicht geladen werden.","对话加载失败。"],
"تنظیمات Text-to-Speech و صدای فارسی گوشی را بررسی کن.":["Check the phone's Text-to-Speech settings and Persian voice.","Comprueba los ajustes de Text-to-Speech y la voz persa del teléfono.","Vérifiez les paramètres Text-to-Speech et la voix persane du téléphone.","Überprüfe die Text-to-Speech-Einstellungen und die persische Stimme des Telefons.","请检查手机的 Text-to-Speech 设置和波斯语语音。"],
"جست‌وجوی وب درخواست می‌شود؛ فعال‌بودن کلید Tavily در سرور لازم است.":["Web search is being requested; the Tavily key must be enabled on the server.","Se solicita una búsqueda web; la clave de Tavily debe estar activada en el servidor.","Une recherche Web est demandée ; la clé Tavily doit être activée sur le serveur.","Websuche wird angefordert; der Tavily-Schlüssel muss auf dem Server aktiviert sein.","正在请求网页搜索；服务器必须启用 Tavily 密钥。"],
"جست‌وجوی وب خاموش شد.":["Web search turned off.","Búsqueda web desactivada.","Recherche Web désactivée.","Websuche ausgeschaltet.","网页搜索已关闭。"],
"🔊 خواندن: روشن":["🔊 Read aloud: on","🔊 Lectura en voz alta: activada","🔊 Lecture à voix haute : activée","🔊 Vorlesen: ein","🔊 朗读：开启"],
"🔊 خواندن: خاموش":["🔊 Read aloud: off","🔊 Lectura en voz alta: desactivada","🔊 Lecture à voix haute : désactivée","🔊 Vorlesen: aus","🔊 朗读：关闭"],
"تشخیص گفتار در این مرورگر پشتیبانی نمی‌شود؛ از میکروفون صفحه‌کلید گوشی استفاده کن یا مرورگر سازگار را امتحان کن.":["Speech recognition is not supported in this browser; use your phone keyboard microphone or try a compatible browser.","Este navegador no admite el reconocimiento de voz; usa el micrófono del teclado del teléfono o prueba otro navegador compatible.","La reconnaissance vocale n’est pas prise en charge par ce navigateur ; utilisez le micro du clavier du téléphone ou essayez un navigateur compatible.","Dieser Browser unterstützt keine Spracherkennung; verwende das Mikrofon der Telefontastatur oder einen kompatiblen Browser.","此浏览器不支持语音识别；请使用手机键盘麦克风或尝试兼容的浏览器。"],
"ضبط گفتار متوقف شد.":["Voice recording stopped.","Se detuvo la grabación de voz.","Enregistrement vocal arrêté.","Sprachaufnahme gestoppt.","语音录制已停止。"],
"مجوز میکروفون داده نشده است. دسترسی Microphone مرورگر را فعال کن.":["Microphone permission was not granted. Enable microphone access in your browser.","No se concedió permiso para el micrófono. Activa el acceso al micrófono en el navegador.","L’autorisation du microphone n’a pas été accordée. Activez l’accès au microphone dans le navigateur.","Mikrofonberechtigung wurde nicht erteilt. Aktiviere den Mikrofonzugriff im Browser.","未授予麦克风权限。请在浏览器中启用麦克风访问。"],
"سرویس تشخیص گفتار برای این مرورگر یا منطقه در دسترس نیست.":["Speech recognition is unavailable for this browser or region.","El reconocimiento de voz no está disponible para este navegador o región.","La reconnaissance vocale est indisponible pour ce navigateur ou cette région.","Spracherkennung ist für diesen Browser oder diese Region nicht verfügbar.","此浏览器或地区无法使用语音识别服务。"],
"صدایی تشخیص داده نشد؛ دوباره واضح صحبت کن.":["No speech was detected; speak clearly and try again.","No se detectó voz; habla con claridad e inténtalo de nuevo.","Aucune parole détectée ; parlez clairement et réessayez.","Keine Sprache erkannt; sprich deutlich und versuche es erneut.","未检测到语音；请清晰地再说一次。"],
"میکروفون پیدا نشد یا در دسترس نیست.":["Microphone not found or unavailable.","No se encontró el micrófono o no está disponible.","Microphone introuvable ou indisponible.","Mikrofon nicht gefunden oder nicht verfügbar.","未找到麦克风或麦克风不可用。"],
"ارتباط اینترنت برای تشخیص گفتار برقرار نشد.":["No internet connection for speech recognition.","No hay conexión a Internet para el reconocimiento de voz.","Aucune connexion Internet pour la reconnaissance vocale.","Keine Internetverbindung für die Spracherkennung.","语音识别无法连接互联网。"],
"تشخیص گفتار فارسی در این سرویس پشتیبانی نمی‌شود.":["Persian speech recognition is not supported by this service.","Este servicio no admite el reconocimiento de voz en persa.","Ce service ne prend pas en charge la reconnaissance vocale en persan.","Dieser Dienst unterstützt keine persische Spracherkennung.","此服务不支持波斯语语音识别。"],
"تشخیص گفتار ناموفق بود:":["Speech recognition failed:","El reconocimiento de voz falló:","Échec de la reconnaissance vocale :","Spracherkennung fehlgeschlagen:","语音识别失败："],
"گفتار واضحی تشخیص داده نشد؛ دوباره امتحان کن.":["No clear speech was detected; try again.","No se detectó un habla clara; inténtalo de nuevo.","Aucune parole claire détectée ; réessayez.","Keine klare Sprache erkannt; versuche es erneut.","未检测到清晰语音；请重试。"],
"گفتار به متن تبدیل شد؛ متن را بررسی کن و سپس ارسال کن.":["Speech was transcribed; review the text and then send it.","La voz se convirtió en texto; revísalo y luego envíalo.","La parole a été convertie en texte ; vérifiez-le puis envoyez-le.","Sprache wurde in Text umgewandelt; überprüfe ihn und sende ihn dann.","语音已转换为文字；请检查后发送。"],
"شنیدن تمام شد؛ گفتار قابل‌تشخیصی دریافت نشد.":["Listening finished; no recognizable speech was received.","Terminó la escucha; no se recibió voz reconocible.","L’écoute est terminée ; aucune parole reconnaissable n’a été reçue.","Abhören beendet; keine erkennbare Sprache empfangen.","聆听结束；未识别到语音。"],
"در حال شنیدن فارسی…":["Listening in Persian…","Escuchando en persa…","Écoute en persan…","Höre auf Persisch…","正在聆听波斯语…"],
"شروع میکروفون ممکن نشد؛ ممکن است مجوز یا سرویس گفتار در دسترس نباشد.":["Could not start the microphone; permission or speech service may be unavailable.","No se pudo iniciar el micrófono; puede que el permiso o el servicio de voz no estén disponibles.","Impossible de démarrer le microphone ; l’autorisation ou le service vocal est peut-être indisponible.","Mikrofon konnte nicht gestartet werden; Berechtigung oder Sprachdienst ist möglicherweise nicht verfügbar.","无法启动麦克风；权限或语音服务可能不可用。"],
"در حال ساخت Embedding برای اسناد دانش…":["Creating embeddings for knowledge documents…","Creando embeddings para documentos de conocimiento…","Création d’embeddings pour les documents de connaissances…","Embeddings für Wissensdokumente werden erstellt…","正在为知识文档创建嵌入向量…"],
"RAG معنایی آماده شد:":["Semantic RAG is ready:","RAG semántico listo:","RAG sémantique prêt :","Semantisches RAG bereit:","语义 RAG 已就绪："],
"سند ایندکس شد.":["Document indexed.","Documento indexado.","Document indexé.","Dokument indexiert.","文档已建立索引。"],
"خواندن نشست ناموفق بود.":["Could not read the session.","No se pudo leer la sesión.","Impossible de lire la session.","Sitzung konnte nicht gelesen werden.","无法读取会话。"],
"دلیل گزارش را کوتاه و دقیق بنویس:":["Briefly and clearly describe the reason for the report:","Describe breve y claramente el motivo del informe:","Décrivez brièvement et clairement le motif du signalement :","Beschreibe den Meldegrund kurz und präzise:","请简短、准确地说明举报原因："],
"گزارش ثبت شد. از بخش «گزارش‌های من» می‌توانی وضعیتش را ببینی.":["Report submitted. You can check its status under My Reports.","Informe enviado. Puedes consultar su estado en «Mis informes».","Signalement envoyé. Vous pouvez consulter son statut dans «Mes signalements».","Meldung eingereicht. Du kannst den Status unter „Meine Meldungen“ ansehen.","举报已提交。你可以在“我的举报”中查看状态。"],
"ارسال گزارش ناموفق بود:":["Could not submit the report:","No se pudo enviar el informe:","Impossible d’envoyer le signalement :","Meldung konnte nicht eingereicht werden:","无法提交举报："],
"بارگذاری گزارش‌ها ناموفق بود:":["Could not load reports:","No se pudieron cargar los informes:","Impossible de charger les signalements :","Meldungen konnten nicht geladen werden:","无法加载举报："],
"در حال دریافت گزارش‌ها…":["Loading reports…","Cargando informes…","Chargement des signalements…","Meldungen werden geladen…","正在获取举报…"],
"گزارش‌های مدیر در دسترس نیست:":["Admin reports are unavailable:","Los informes de administrador no están disponibles:","Les signalements administrateur sont indisponibles :","Administratorberichte sind nicht verfügbar:","管理员举报不可用："],
"شناسه حساب گزارش‌شده پیدا نشد؛ برای جلوگیری از مجازات اشتباه، اخطار یا بن ثبت نشد.":["The reported account ID was not found; no warning or ban was recorded to avoid an incorrect penalty.","No se encontró el ID de la cuenta denunciada; no se registró ninguna advertencia ni suspensión para evitar una sanción incorrecta.","L’identifiant du compte signalé est introuvable ; aucun avertissement ni bannissement n’a été enregistré afin d’éviter une sanction erronée.","Die ID des gemeldeten Kontos wurde nicht gefunden; um eine falsche Strafe zu vermeiden, wurde keine Verwarnung oder Sperre erfasst.","未找到被举报账户的 ID；为避免错误处罚，未记录警告或封禁。"],
"دلیل و توضیح تصمیم مدیر را وارد کن:":["Enter the reason and explanation for the admin decision:","Introduce el motivo y la explicación de la decisión del administrador:","Saisissez le motif et l’explication de la décision de l’administrateur :","Gib den Grund und die Erklärung für die Administratorentscheidung ein:","请输入管理员决定的原因和说明："],
"تصمیم ثبت شد و در تاریخچه باقی می‌ماند.":["Decision recorded and retained in history.","Decisión registrada y conservada en el historial.","Décision enregistrée et conservée dans l’historique.","Entscheidung erfasst und im Verlauf gespeichert.","决定已记录并保留在历史记录中。"],
"در حال بارگذاری صف…":["Loading queue…","Cargando cola…","Chargement de la file…","Warteschlange wird geladen…","正在加载队列…"],
"در انتظار تحلیل":["Awaiting analysis","Pendiente de análisis","En attente d’analyse","Wartet auf Analyse","等待分析"],
"صف نظارت در دسترس نیست:":["Moderation queue is unavailable:","La cola de moderación no está disponible:","La file de modération est indisponible :","Moderationswarteschlange ist nicht verfügbar:","审核队列不可用："],
"ثبت اخطار":["Issue warning","Emitir advertencia","Émettre un avertissement","Verwarnung aussprechen","记录警告"],
"محرومیت ۲۴ ساعته":["24-hour suspension","Suspensión de 24 horas","Suspension de 24 heures","24-Stunden-Sperre","暂停 24 小时"],
"بستن به‌عنوان بدون تخلف":["Close as no violation","Cerrar sin infracción","Clore sans infraction","Als Verstoß-frei schließen","按无违规关闭"],
"ثبت بررسی مالک بدون مجازات":["Record owner review without penalty","Registrar revisión del propietario sin sanción","Enregistrer l’examen du propriétaire sans sanction","Eigentümerprüfung ohne Strafe erfassen","记录所有者审核且不处罚"],
"بررسی مدیر: محتوای ارسالی خلاف قوانین تشخیص داده شد.":["Moderator review: submitted content was found to violate the rules.","Revisión del moderador: el contenido enviado infringía las normas.","Examen de modération : le contenu envoyé a été jugé contraire aux règles.","Moderationsprüfung: Der eingereichte Inhalt verstößt gegen die Regeln.","管理员审核：提交的内容被认定违反规则。"],
"بررسی مدیر: تخلف محتوایی؛ محرومیت موقت ۲۴ ساعته.":["Moderator review: content violation; temporary 24-hour suspension.","Revisión del moderador: infracción de contenido; suspensión temporal de 24 horas.","Examen de modération : infraction au contenu ; suspension temporaire de 24 heures.","Moderationsprüfung: Inhaltsverstoß; vorübergehende Sperre für 24 Stunden.","管理员审核：内容违规；临时暂停 24 小时。"],
"بررسی توسط مالک ثبت شد؛ به‌دلیل تعارض منافع هیچ مجازاتی اعمال نشد.":["Owner review recorded; no penalty was applied due to a conflict of interest.","Revisión del propietario registrada; no se aplicó ninguna sanción debido a un conflicto de intereses.","Examen du propriétaire enregistré ; aucune sanction n’a été appliquée en raison d’un conflit d’intérêts.","Eigentümerprüfung erfasst; aufgrund eines Interessenkonflikts wurde keine Strafe verhängt.","已记录所有者审核；由于存在利益冲突，未实施处罚。"],
"حساب صاحب پیام به مدت ۲۴ ساعت محروم شود؟":["Suspend the message author's account for 24 hours?","¿Suspender durante 24 horas la cuenta del autor del mensaje?","Suspendre le compte de l’auteur du message pendant 24 heures ?","Das Konto des Nachrichtenverfassers für 24 Stunden sperren?","是否暂停消息发送者账户 24 小时？"],
"فقط نتیجه بررسی ثبت شود؛ هیچ اخطار یا محرومیتی اعمال نمی‌شود. ادامه می‌دهی؟":["Record the review result only; no warning or suspension will be applied. Continue?","Registrar solo el resultado de la revisión; no se aplicará ninguna advertencia ni suspensión. ¿Continuar?","Enregistrer uniquement le résultat de l’examen ; aucun avertissement ni suspension ne sera appliqué. Continuer ?","Nur das Prüfergebnis erfassen; es wird keine Verwarnung oder Sperre verhängt. Fortfahren?","仅记录审核结果；不会实施警告或暂停。是否继续？"],
"اخطار رسمی برای صاحب پیام ثبت شود؟":["Issue an official warning to the message author?","¿Registrar una advertencia oficial para el autor del mensaje?","Émettre un avertissement officiel à l’auteur du message ?","Dem Verfasser der Nachricht eine offizielle Verwarnung erteilen?","是否向消息发送者发出正式警告？"],
"این مورد به‌عنوان «بدون تخلف» بسته شود؟":["Close this case as “no violation”?","¿Cerrar este caso como «sin infracción»?","Clore ce dossier comme « aucune infraction » ?","Diesen Fall als „kein Verstoß“ schließen?","是否将此事项标记为“无违规”并关闭？"],
"نتیجه با موفقیت در سرور ثبت شد.":["Result successfully recorded on the server.","Resultado registrado correctamente en el servidor.","Résultat enregistré avec succès sur le serveur.","Ergebnis erfolgreich auf dem Server erfasst.","结果已成功记录到服务器。"],
"در حال دریافت تاریخچه…":["Loading history…","Cargando historial…","Chargement de l’historique…","Verlauf wird geladen…","正在获取历史记录…"],
"تاریخچه در دسترس نیست:":["History is unavailable:","El historial no está disponible:","L’historique est indisponible :","Verlauf ist nicht verfügbar:","历史记录不可用："],
"در حال دریافت تاریخچه صف…":["Loading queue history…","Cargando historial de la cola…","Chargement de l’historique de la file…","Warteschlangenverlauf wird geladen…","正在获取队列历史记录…"],
"تاریخچه صف در دسترس نیست:":["Queue history is unavailable:","El historial de la cola no está disponible:","L’historique de la file est indisponible :","Warteschlangenverlauf ist nicht verfügbar:","队列历史记录不可用："],
"دلیل تصمیم مدیر:":["Admin decision reason:","Motivo de la decisión del administrador:","Motif de la décision de l’administrateur :","Grund der Administratorentscheidung:","管理员决定原因："],
"تصمیم ثبت شد.":["Decision recorded.","Decisión registrada.","Décision enregistrée.","Entscheidung erfasst.","决定已记录。"],
"فهرست حساب‌ها در دسترس نیست:":["Account list is unavailable:","La lista de cuentas no está disponible:","La liste des comptes est indisponible :","Kontoliste ist nicht verfügbar:","账户列表不可用："],
"دلیل اقدام را وارد کن:":["Enter the reason for the action:","Introduce el motivo de la acción:","Saisissez le motif de l’action :","Gib den Grund für die Aktion ein:","请输入操作原因："],
"در حال بارگذاری تاریخچه…":["Loading history…","Cargando historial…","Chargement de l’historique…","Verlauf wird geladen…","正在加载历史记录…"],
"برای ثبت تصمیم همراه با تاریخچه، از مرکز رسیدگی در پنل مدیر استفاده کن.":["To record a decision with history, use the case review center in the admin panel.","Para registrar una decisión con historial, usa el centro de revisión del panel de administración.","Pour enregistrer une décision avec son historique, utilisez le centre d’examen du panneau d’administration.","Um eine Entscheidung mit Verlauf zu erfassen, verwende das Fallprüfungszentrum im Adminbereich.","如需连同历史记录一起记录决定，请使用管理员面板中的案件审核中心。"],
"صف مدیریت از مرکز رسیدگی پنل مدیر بارگذاری می‌شود.":["The moderation queue is loaded from the admin panel's review center.","La cola de moderación se carga desde el centro de revisión del panel de administración.","La file de modération est chargée depuis le centre d’examen du panneau d’administration.","Die Moderationswarteschlange wird aus dem Prüfzentrum des Adminbereichs geladen.","审核队列从管理员面板的审核中心加载。"],
"سرور تغییر مسدودسازی را تأیید نکرد.":["The server did not confirm the blocking change.","El servidor no confirmó el cambio de bloqueo.","Le serveur n’a pas confirmé la modification du blocage.","Der Server hat die Änderung der Blockierung nicht bestätigt.","服务器未确认屏蔽状态更改。"],
"تغییر مسدودسازی ناموفق بود:":["Blocking change failed:","El cambio de bloqueo falló:","Échec de la modification du blocage :","Änderung der Blockierung fehlgeschlagen:","屏蔽状态更改失败："],
"اتصال اینترنت در دسترس نیست":["Internet connection is unavailable","La conexión a Internet no está disponible","La connexion Internet est indisponible","Internetverbindung nicht verfügbar","网络连接不可用"],
"سرویس PlayVault پاسخ سالم نمی‌دهد":["PlayVault service is not responding normally","El servicio de PlayVault no responde correctamente","Le service PlayVault ne répond pas normalement","Der PlayVault-Dienst antwortet nicht ordnungsgemäß","PlayVault 服务响应异常"],
"دستگاه به اینترنت دسترسی ندارد. پس از برقراری ارتباط، دوباره تلاش کن.":["The device has no internet access. Try again after reconnecting.","El dispositivo no tiene acceso a Internet. Vuelve a intentarlo cuando se restablezca la conexión.","L’appareil n’a pas accès à Internet. Réessayez une fois la connexion rétablie.","Das Gerät hat keinen Internetzugang. Versuche es nach Wiederherstellung der Verbindung erneut.","设备无法访问互联网。恢复连接后请重试。"],
"سرور پاسخ داده اما سرویس اصلی در حال حاضر آماده نیست. تا رفع اختلال، ورود به سایت متوقف شده است.":["The server responded, but the main service is not ready. Website sign-in is paused until the issue is resolved.","El servidor respondió, pero el servicio principal no está listo. El acceso al sitio está pausado hasta que se resuelva el problema.","Le serveur a répondu, mais le service principal n’est pas prêt. La connexion au site est suspendue jusqu’à la résolution du problème.","Der Server hat geantwortet, aber der Hauptdienst ist nicht bereit. Die Website-Anmeldung ist bis zur Behebung pausiert.","服务器已响应，但主服务尚未就绪。问题解决前，网站登录已暂停。"],
"ارتباط با سرور اصلی PlayVault برقرار نشد. ممکن است اختلال شبکه یا سرور باشد؛ علت دقیق از روی این بررسی قابل تشخیص نیست.":["Could not connect to the main PlayVault server. This may be a network or server issue; this check cannot determine the exact cause.","No se pudo conectar con el servidor principal de PlayVault. Puede ser un problema de red o del servidor; esta comprobación no puede determinar la causa exacta.","Impossible de se connecter au serveur principal PlayVault. Il peut s’agir d’un problème réseau ou serveur ; ce contrôle ne permet pas d’en déterminer la cause exacte.","Verbindung zum PlayVault-Hauptserver fehlgeschlagen. Möglicherweise liegt ein Netzwerk- oder Serverproblem vor; diese Prüfung kann die genaue Ursache nicht bestimmen.","无法连接到 PlayVault 主服务器。可能是网络或服务器问题；此检查无法确定具体原因。"],
"اتصال برقرار شد":["Connected","Conectado","Connecté","Verbunden","已连接"],
"اینترنت دستگاه قطع است":["Device is offline","El dispositivo no tiene conexión","L’appareil est hors ligne","Gerät ist offline","设备网络已断开"],
"سرویس اصلی خطا برگرداند":["The main service returned an error","El servicio principal devolvió un error","Le service principal a renvoyé une erreur","Der Hauptdienst hat einen Fehler zurückgegeben","主服务返回错误"],
"سرور اصلی در دسترس نیست":["Main server is unavailable","El servidor principal no está disponible","Le serveur principal est indisponible","Hauptserver nicht verfügbar","主服务器不可用"],
"اختلال در سرویس PlayVault":["PlayVault service disruption","Interrupción del servicio de PlayVault","Perturbation du service PlayVault","Störung des PlayVault-Dienstes","PlayVault 服务异常"],
"اتصال به سرور برقرار نیست":["Not connected to the server","No hay conexión con el servidor","Aucune connexion au serveur","Keine Verbindung zum Server","未连接到服务器"],
"اتصال اینترنت دستگاه برقرار نیست؛ سایت در حالت ذخیره‌شده باقی می‌ماند.":["The device has no internet connection; the site will remain in cached mode.","El dispositivo no tiene conexión a Internet; el sitio permanecerá en modo guardado.","L’appareil n’est pas connecté à Internet ; le site restera en mode mis en cache.","Das Gerät hat keine Internetverbindung; die Website bleibt im Cache-Modus.","设备未连接互联网；网站将保持缓存模式。"],
"سرور پاسخ داده اما سرویس سلامت خطا برگردانده است؛ امکانات آنلاین ممکن است موقتاً کار نکنند.":["The server responded, but the health service returned an error; online features may temporarily be unavailable.","El servidor respondió, pero el servicio de estado devolvió un error; algunas funciones en línea pueden no estar disponibles temporalmente.","Le serveur a répondu, mais le service de santé a renvoyé une erreur ; certaines fonctions en ligne peuvent être temporairement indisponibles.","Der Server hat geantwortet, aber der Gesundheitsdienst meldete einen Fehler; Online-Funktionen sind möglicherweise vorübergehend nicht verfügbar.","服务器已响应，但健康检查服务返回错误；在线功能可能暂时无法使用。"],
"در حال حاضر سرور PlayVault پاسخ نمی‌دهد؛ این لزوماً به معنی قطع اینترنت دستگاه نیست.":["The PlayVault server is not responding right now; this does not necessarily mean your device is offline.","El servidor de PlayVault no responde ahora; esto no significa necesariamente que tu dispositivo no tenga Internet.","Le serveur PlayVault ne répond pas actuellement ; cela ne signifie pas nécessairement que votre appareil est hors ligne.","Der PlayVault-Server antwortet derzeit nicht; das bedeutet nicht unbedingt, dass dein Gerät offline ist.","PlayVault 服务器目前没有响应；这并不一定意味着你的设备断网。"],
"اختلال سرور":["Server disruption","Problema del servidor","Incident serveur","Serverstörung","服务器异常"],
"وضعیت اتصال به سرویس اصلی PlayVault":["Connection status of the main PlayVault service","Estado de conexión del servicio principal de PlayVault","État de connexion au service principal PlayVault","Verbindungsstatus des PlayVault-Hauptdienstes","PlayVault 主服务连接状态"],
"رایگان با خرید درون‌برنامه‌ای":["Free with in-app purchases","Gratis con compras dentro de la aplicación","Gratuit avec achats intégrés","Kostenlos mit In-App-Käufen","免费，含应用内购买"],
"فایل مجاز":["Allowed file","Archivo permitido","Fichier autorisé","Zulässige Datei","允许的文件"],
"دریافت از منبع رسمی":["Get from official source","Obtener de la fuente oficial","Obtenir depuis la source officielle","Von offizieller Quelle beziehen","从官方来源获取"],
"نیازمند Plus":["Requires Plus","Requiere Plus","Nécessite Plus","Plus erforderlich","需要 Plus"],
"بدون محدودیت Plus":["Unlimited with Plus","Sin límites con Plus","Sans limite avec Plus","Unbegrenzt mit Plus","Plus 无限制"],
"پلتفرم نامشخص":["Unknown platform","Plataforma desconocida","Plateforme inconnue","Unbekannte Plattform","未知平台"],
"آفلاین هستی؛ برای تازه‌سازی کتابخانه به اینترنت وصل شو.":["You're offline; connect to the internet to refresh the library.","Estás sin conexión; conéctate a Internet para actualizar la biblioteca.","Vous êtes hors ligne ; connectez-vous à Internet pour actualiser la bibliothèque.","Du bist offline; verbinde dich mit dem Internet, um die Bibliothek zu aktualisieren.","你当前处于离线状态；连接网络以刷新游戏库。"],
"در حال دریافت اطلاعات سروری…":["Loading server data…","Cargando datos del servidor…","Chargement des données du serveur…","Serverdaten werden geladen…","正在获取服务器数据…"],
"اتصال به سرور ناموفق بود؛ کتابخانه محلی همچنان در همین فهرست یکپارچه در دسترس است.":["Server connection failed; the local library remains available in this unified list.","Falló la conexión con el servidor; la biblioteca local sigue disponible en esta lista unificada.","La connexion au serveur a échoué ; la bibliothèque locale reste disponible dans cette liste unifiée.","Serververbindung fehlgeschlagen; die lokale Bibliothek bleibt in dieser einheitlichen Liste verfügbar.","服务器连接失败；本地游戏库仍可在此统一列表中使用。"],
"ابزار پشتیبان‌گیری موجود نیست.":["Backup tool is unavailable.","La herramienta de copia de seguridad no está disponible.","L’outil de sauvegarde est indisponible.","Sicherungswerkzeug ist nicht verfügbar.","备份工具不可用。"],
"اولین بازدید روزانه ثبت‌شده":["First daily visit recorded","Primera visita diaria registrada","Première visite quotidienne enregistrée","Erster täglicher Besuch erfasst","首次每日访问已记录"],
"ذخیره اولین بازی در علاقه‌مندی‌ها":["Save your first game to favorites","Guardar tu primer juego en favoritos","Ajouter votre premier jeu aux favoris","Erstes Spiel zu Favoriten hinzufügen","收藏你的第一款游戏"],
"ذخیره پنج بازی متفاوت":["Save five different games","Guardar cinco juegos diferentes","Enregistrer cinq jeux différents","Fünf verschiedene Spiele speichern","收藏五款不同的游戏"],
"ثبت نقد برای سه بازی متفاوت":["Review three different games","Escribir reseñas para tres juegos diferentes","Évaluer trois jeux différents","Drei verschiedene Spiele bewerten","评价三款不同的游戏"],
"بازدید در هفت روز متفاوت":["Visit on seven different days","Visitar en siete días diferentes","Visiter sept jours différents","An sieben verschiedenen Tagen besuchen","在七个不同的日期访问"],
"برای دیدن دستاوردهای حساب وارد شو.":["Sign in to view account achievements.","Inicia sesión para ver los logros de tu cuenta.","Connectez-vous pour voir les succès de votre compte.","Melde dich an, um deine Kontoerfolge zu sehen.","登录以查看账户成就。"],
"🏅 بازشده":["🏅 Unlocked","🏅 Desbloqueado","🏅 Débloqué","🏅 Freigeschaltet","🏅 已解锁"],
"🔒 قفل":["🔒 Locked","🔒 Bloqueado","🔒 Verrouillé","🔒 Gesperrt","🔒 已锁定"],
"بارگذاری دستاوردها ناموفق بود.":["Could not load achievements.","No se pudieron cargar los logros.","Impossible de charger les succès.","Erfolge konnten nicht geladen werden.","无法加载成就。"],
"حداقل دو حرف وارد کن":["Enter at least two characters","Introduce al menos dos caracteres","Saisissez au moins deux caractères","Gib mindestens zwei Zeichen ein","请输入至少两个字符"],
"درخواست ارسال شد.":["Request sent.","Solicitud enviada.","Demande envoyée.","Anfrage gesendet.","请求已发送。"],
"ارسال ناموفق:":["Sending failed:","Envío fallido:","Échec de l’envoi :","Senden fehlgeschlagen:","发送失败："],
"عنوان، خلاصه و لینک https لازم است":["A title, summary, and HTTPS link are required","Se requieren un título, un resumen y un enlace HTTPS","Un titre, un résumé et un lien HTTPS sont requis","Titel, Zusammenfassung und HTTPS-Link sind erforderlich","需要填写标题、摘要和 HTTPS 链接"],
"خبر منتشر شد.":["News published.","Noticia publicada.","Actualité publiée.","Nachricht veröffentlicht.","新闻已发布。"],
"نام جست‌وجو را بنویس":["Enter a search term","Escribe un término de búsqueda","Saisissez un terme de recherche","Gib einen Suchbegriff ein","请输入搜索词"],
"بخش‌های اصلی صفحه":["Main page sections","Secciones principales de la página","Sections principales de la page","Hauptbereiche der Seite","页面主要部分"],
"کتابخانه محلی":["Local library","Biblioteca local","Bibliothèque locale","Lokale Bibliothek","本地游戏库"],
"کلاینت Supabase":["Supabase client","Cliente de Supabase","Client Supabase","Supabase-Client","Supabase 客户端"],
"وضعیت شبکه":["Network status","Estado de la red","État du réseau","Netzwerkstatus","网络状态"],
"دسترسی مدیر تأیید نشده":["Admin access not verified","Acceso de administrador no verificado","Accès administrateur non vérifié","Administratorzugriff nicht bestätigt","管理员权限未验证"],
"اتصال اینترنت":["Internet connection","Conexión a Internet","Connexion Internet","Internetverbindung","网络连接"],
"Supabase و کاتالوگ":["Supabase and catalog","Supabase y catálogo","Supabase et catalogue","Supabase und Katalog","Supabase 与目录"],
"فهرست انتشار":["Release list","Lista de publicaciones","Liste des versions","Veröffentlichungsliste","发布列表"],
"دریافت گزارش خطا":["Get error report","Obtener informe de errores","Obtenir le rapport d’erreur","Fehlerbericht abrufen","获取错误报告"],
"بررسی سلامت کامل نشد:":["Health check did not complete:","La comprobación de estado no se completó:","Le contrôle de santé n’a pas abouti :","Integritätsprüfung nicht abgeschlossen:","健康检查未完成："],
"حساب آنلاین متصل است؛ امکانات در حال تازه‌سازی.":["Online account connected; features are refreshing.","Cuenta en línea conectada; se están actualizando las funciones.","Compte en ligne connecté ; actualisation des fonctionnalités.","Onlinekonto verbunden; Funktionen werden aktualisiert.","在线账户已连接；正在刷新功能。"],
"صفحه کامل اطلاعات بازی":["Full game details page","Página completa de información del juego","Page complète des informations du jeu","Vollständige Spielinformationsseite","完整游戏详情页"],
"عنوان و متن اطلاعیه را کامل کن.":["Complete the announcement title and text.","Completa el título y el texto del anuncio.","Complétez le titre et le texte de l’annonce.","Vervollständige Titel und Text der Mitteilung.","请填写公告标题和内容。"],
"حداقل یک مقصد را انتخاب کن.":["Select at least one destination.","Selecciona al menos un destino.","Sélectionnez au moins une destination.","Wähle mindestens ein Ziel aus.","请至少选择一个目标。"],
"جشنواره یا مسابقه":["Festival or competition","Festival o concurso","Festival ou concours","Festival oder Wettbewerb","节日活动或比赛"],
"اطلاعیه فنی":["Technical announcement","Anuncio técnico","Annonce technique","Technische Mitteilung","技术公告"],
"نشست مدیر معتبر نیست؛ دوباره وارد شو.":["Admin session is invalid; sign in again.","La sesión del administrador no es válida; vuelve a iniciar sesión.","La session administrateur n’est pas valide ; reconnectez-vous.","Administratorsitzung ungültig; melde dich erneut an.","管理员会话无效；请重新登录。"],
"در حال ارسال به مقصدهای انتخاب‌شده…":["Sending to selected destinations…","Enviando a los destinos seleccionados…","Envoi vers les destinations sélectionnées…","Wird an ausgewählte Ziele gesendet…","正在发送到所选目标…"]
});


Object.assign(rows,{
"تأیید کد و ورود":["Verify code and sign in","Verificar el código e iniciar sesión","Vérifier le code et se connecter","Code bestätigen und anmelden","验证代码并登录"],
"ورود تلگرام یک مسیر مستقل از جیمیل است. برای ادامه، بات PlayVault را باز کن و شماره خودت را با دکمه رسمی تلگرام به اشتراک بگذار.":["Telegram sign-in is separate from Gmail. Open the PlayVault bot and share your number using Telegram’s official button to continue.","El acceso por Telegram es independiente de Gmail. Abre el bot de PlayVault y comparte tu número con el botón oficial de Telegram para continuar.","La connexion Telegram est indépendante de Gmail. Ouvrez le bot PlayVault et partagez votre numéro avec le bouton officiel de Telegram pour continuer.","Die Telegram-Anmeldung ist unabhängig von Gmail. Öffne den PlayVault-Bot und teile deine Nummer über die offizielle Telegram-Schaltfläche.","Telegram 登录独立于 Gmail。打开 PlayVault 机器人，并使用 Telegram 官方按钮分享你的号码以继续。"],
"بازکردن بات PlayVault در تلگرام ↗":["Open the PlayVault Telegram bot ↗","Abrir el bot de PlayVault en Telegram ↗","Ouvrir le bot PlayVault sur Telegram ↗","PlayVault-Telegram-Bot öffnen ↗","打开 PlayVault Telegram 机器人 ↗"],
"در بات روی Start بزن و سپس «اشتراک‌گذاری شماره تلفن» را انتخاب کن. فقط شماره متعلق به همان حساب تلگرام پذیرفته می‌شود.":["In the bot, tap Start, then choose Share phone number. Only the number belonging to that Telegram account is accepted.","En el bot, pulsa Start y luego elige Compartir número de teléfono. Solo se acepta el número de esa cuenta de Telegram.","Dans le bot, appuyez sur Start, puis choisissez Partager le numéro de téléphone. Seul le numéro de ce compte Telegram est accepté.","Tippe im Bot auf Start und wähle anschließend Telefonnummer teilen. Es wird nur die Nummer dieses Telegram-Kontos akzeptiert.","在机器人中点击 Start，然后选择分享电话号码。只接受该 Telegram 账户绑定的号码。"],
"کد شش‌رقمی ارسال‌شده در تلگرام":["Six-digit code sent in Telegram","Código de seis dígitos enviado por Telegram","Code à six chiffres envoyé sur Telegram","Sechsstelliger Code, der über Telegram gesendet wurde","通过 Telegram 发送的六位验证码"],
"مرا به خاطر بسپار":["Remember me","Recuérdame","Se souvenir de moi","Angemeldet bleiben","记住我"],
"تا ۴ روز روی این دستگاه":["For up to 4 days on this device","Hasta 4 días en este dispositivo","Jusqu’à 4 jours sur cet appareil","Bis zu 4 Tage auf diesem Gerät","在此设备上保留最多 4 天"],
"همگام‌سازی ابری":["Cloud sync","Sincronización en la nube","Synchronisation cloud","Cloud-Synchronisierung","云同步"],
"کد پیگیری درج‌شده در رسید":["Tracking code shown on the receipt","Código de seguimiento indicado en el recibo","Code de suivi indiqué sur le reçu","Auf dem Beleg angegebener Tracking-Code","收据上显示的跟踪代码"],
"پیدا کردن بازیکن و دنبال‌کردن":["Find and follow players","Buscar y seguir jugadores","Trouver et suivre des joueurs","Spieler finden und folgen","查找并关注玩家"],
"ثبت و ارسال":["Submit and send","Enviar","Envoyer","Absenden und senden","提交并发送"],
"پیگیری بازخوردهای من":["My feedback history","Historial de mis comentarios","Historique de mes retours","Mein Feedback-Verlauf","我的反馈记录"],
"بازخوردهای ثبت‌شده خودت اینجا نمایش داده می‌شوند.":["Your submitted feedback will appear here.","Tus comentarios enviados aparecerán aquí.","Vos retours envoyés apparaîtront ici.","Dein gesendetes Feedback wird hier angezeigt.","你提交的反馈会显示在这里。"],
"تنظیمات اتصال":["Connection settings","Configuración de conexión","Paramètres de connexion","Verbindungseinstellungen","连接设置"],
"تنظیم آدرس تابع":["Set function URL","Configurar URL de la función","Définir l’URL de la fonction","Funktions-URL festlegen","设置函数 URL"],
"کلید API فقط در Secrets سرور نگهداری شود.":["Keep API keys only in server Secrets.","Guarda las claves API únicamente en los Secrets del servidor.","Conservez les clés API uniquement dans les Secrets du serveur.","API-Schlüssel nur in den Server-Secrets speichern.","API 密钥仅保存在服务器 Secrets 中。"],
"آزمایش تحلیل":["Analysis test","Prueba de análisis","Test d’analyse","Analysetest","分析测试"],
"متن عمومی برای بررسی":["Public text to review","Texto público para revisar","Texte public à examiner","Öffentlicher Text zur Prüfung","待检查的公开文本"],
"نتیجه تحلیل پس از استقرار Function نمایش داده می‌شود.":["The analysis result will appear after the Function is deployed.","El resultado del análisis aparecerá después de desplegar la Function.","Le résultat de l’analyse apparaîtra après le déploiement de la Function.","Das Analyseergebnis wird nach der Bereitstellung der Function angezeigt.","部署 Function 后将显示分析结果。"],
"بات پیشنهاد می‌دهد؛ اقدام جدی با تأیید مدیر انجام خواهد شد.":["The bot makes suggestions; consequential actions require administrator approval.","El bot ofrece sugerencias; las acciones importantes requieren aprobación del administrador.","Le bot propose des suggestions ; les actions importantes nécessitent l’approbation d’un administrateur.","Der Bot macht Vorschläge; wichtige Aktionen benötigen die Freigabe eines Administrators.","机器人提供建议；重要操作需要管理员批准。"],
"صف نظارت":["Moderation queue","Cola de moderación","File de modération","Moderationswarteschlange","审核队列"],
"پس از راه‌اندازی سرور، موارد علامت‌گذاری‌شده و دلیل/شدت در این بخش قابل مشاهده خواهند بود.":["After the server is configured, flagged items and their reasons/severity will appear here.","Cuando el servidor esté configurado, aquí aparecerán los elementos marcados y su motivo/gravedad.","Une fois le serveur configuré, les éléments signalés et leur motif/gravité apparaîtront ici.","Nach der Servereinrichtung werden markierte Elemente und deren Grund/Schweregrad hier angezeigt.","服务器配置完成后，标记项目及其原因/严重程度将在此显示。"],
"تلاش برای بارگذاری صف":["Try loading the queue","Intentar cargar la cola","Essayer de charger la file","Warteschlange laden versuchen","尝试加载队列"],
"ابزارهای بیشتر گفتگو":["More chat tools","Más herramientas del chat","Plus d’outils de discussion","Weitere Chat-Werkzeuge","更多聊天工具"],
"خوانده‌نشده‌ها":["Unread","No leídos","Non lus","Ungelesen","未读"],
"نام بازیکن":["Player name","Nombre del jugador","Nom du joueur","Spielername","玩家名称"],
"＋ پوشه جدید":["＋ New folder","＋ Nueva carpeta","＋ Nouveau dossier","＋ Neuer Ordner","＋ 新建文件夹"],
"انتخاب پوشه برای گفتگوی باز":["Choose a folder for the open chat","Elegir una carpeta para el chat abierto","Choisir un dossier pour la discussion ouverte","Ordner für den geöffneten Chat auswählen","为当前聊天选择文件夹"],
"انتقال گفتگوی باز":["Move open chat","Mover el chat abierto","Déplacer la discussion ouverte","Geöffneten Chat verschieben","移动当前聊天"],
"برای دریافت گفتگوها وارد حساب آنلاین شو.":["Sign in to load your conversations.","Inicia sesión para cargar tus conversaciones.","Connectez-vous pour charger vos discussions.","Melde dich an, um deine Chats zu laden.","登录以加载你的聊天记录。"],
"یافتن بازیکن":["Find a player","Buscar un jugador","Trouver un joueur","Spieler suchen","查找玩家"],
"مسدودسازی":["Block","Bloquear","Bloquer","Blockieren","屏蔽"],
"تاریخچه تماس":["Call history","Historial de llamadas","Historique des appels","Anrufverlauf","通话记录"],
"آرشیو":["Archive","Archivo","Archives","Archiv","归档"],
"سنجاق گفتگو":["Pin chat","Fijar chat","Épingler la discussion","Chat anheften","置顶聊天"],
"حذف خودکار خاموش":["Auto-delete off","Eliminación automática desactivada","Suppression automatique désactivée","Automatisches Löschen aus","自动删除已关闭"],
"پس از ۱ روز":["After 1 day","Después de 1 día","Après 1 jour","Nach 1 Tag","1 天后"],
"پس از ۷ روز":["After 7 days","Después de 7 días","Après 7 jours","Nach 7 Tagen","7 天后"],
"پس از ۳۰ روز":["After 30 days","Después de 30 días","Après 30 jours","Nach 30 Tagen","30 天后"],
"اعمال زمان":["Apply duration","Aplicar duración","Appliquer la durée","Dauer anwenden","应用时长"],
"بی‌صدا":["Mute","Silenciar","Mettre en sourdine","Stummschalten","静音"],
"پاک‌کردن تاریخچه":["Clear history","Borrar historial","Effacer l’historique","Verlauf löschen","清除记录"],
"رسانه‌ها":["Media","Multimedia","Médias","Medien","媒体"],
"بستن":["Close","Cerrar","Fermer","Schließen","关闭"],
"لغو پاسخ":["Cancel reply","Cancelar respuesta","Annuler la réponse","Antwort abbrechen","取消回复"],
"😀 ایموجی":["😀 Emoji","😀 Emoji","😀 Emoji","😀 Emoji","😀 表情"],
"🎙️ پیام صوتی":["🎙️ Voice message","🎙️ Mensaje de voz","🎙️ Message vocal","🎙️ Sprachnachricht","🎙️ 语音消息"],
"فایل صوتی":["Audio file","Archivo de audio","Fichier audio","Audiodatei","音频文件"],
"در حال ارسال…":["Sending…","Enviando…","Envoi…","Wird gesendet…","正在发送…"],
"در حال ثبت پیام امن…":["Saving secure message…","Guardando mensaje seguro…","Enregistrement du message sécurisé…","Sichere Nachricht wird gespeichert…","正在保存安全消息…"],
"پیام در دسترس نیست.":["Message unavailable.","Mensaje no disponible.","Message indisponible.","Nachricht nicht verfügbar.","消息不可用。"],
"گفتگویی پیدا نشد.":["No conversation found.","No se encontró ninguna conversación.","Aucune discussion trouvée.","Keine Unterhaltung gefunden.","未找到聊天。"],
"گفتگو پیدا نشد.":["Conversation not found.","No se encontró la conversación.","Discussion introuvable.","Unterhaltung nicht gefunden.","未找到聊天。"],
"هنوز رسانه‌ای در این گفتگو ارسال نشده است.":["No media has been sent in this conversation yet.","Todavía no se han enviado archivos multimedia en esta conversación.","Aucun média n’a encore été envoyé dans cette discussion.","In diesem Chat wurden noch keine Medien gesendet.","此聊天中尚未发送媒体。"],
"گفتگو بی‌صدا شد.":["Conversation muted.","Conversación silenciada.","Discussion mise en sourdine.","Unterhaltung stummgeschaltet.","聊天已静音。"],
"اعلان‌های گفتگو دوباره فعال شد.":["Conversation notifications enabled again.","Se reactivaron las notificaciones del chat.","Les notifications de la discussion sont réactivées.","Chat-Benachrichtigungen wieder aktiviert.","聊天通知已重新启用。"],
"این پیام حذف شد":["This message was deleted","Este mensaje se eliminó","Ce message a été supprimé","Diese Nachricht wurde gelöscht","此消息已删除"],
"عمومی":["Public","Público","Public","Öffentlich","公开"],
"خبرها":["News","Noticias","Actualités","Nachrichten","新闻"],
"پشتیبانی":["Support","Soporte","Assistance","Support","支持"],
"رویدادها":["Events","Eventos","Événements","Veranstaltungen","活动"],
"سایر":["Other","Otros","Autres","Sonstiges","其他"],
"ساخت کانال جدید":["Create new channel","Crear un canal nuevo","Créer une nouvelle chaîne","Neuen Kanal erstellen","创建新频道"],
"توضیحات":["Description","Descripción","Description","Beschreibung","说明"],
"دسته‌بندی":["Category","Categoría","Catégorie","Kategorie","类别"],
"خصوصی با دعوت‌نامه":["Private by invitation","Privado por invitación","Privé sur invitation","Privat auf Einladung","邀请制私密"],
"امکان نظر دادن":["Allow comments","Permitir comentarios","Autoriser les commentaires","Kommentare erlauben","允许评论"],
"امکان واکنش":["Allow reactions","Permitir reacciones","Autoriser les réactions","Reaktionen erlauben","允许回应"],
"ساخت کانال":["Create channel","Crear canal","Créer une chaîne","Kanal erstellen","创建频道"],
"کاور کانال":["Channel cover","Portada del canal","Couverture de la chaîne","Kanal-Cover","频道封面"],
"تصویر کانال":["Channel image","Imagen del canal","Image de la chaîne","Kanalbild","频道图片"],
"شناسه UUID حساب":["Account UUID","UUID de la cuenta","UUID du compte","Konto-UUID","账户 UUID"],
"پیام کانال را بنویس…":["Write a channel post…","Escribe una publicación…","Rédigez une publication…","Kanalbeitrag schreiben…","编写频道帖子…"],
"لغو تأیید کانال":["Cancel channel approval","Cancelar la aprobación del canal","Annuler l’approbation de la chaîne","Kanalbestätigung abbrechen","取消频道批准"],
"متن پست زمان‌بندی‌شده":["Scheduled post text","Texto de publicación programada","Texte de publication programmée","Text des geplanten Beitrags","定时帖子内容"],
"پرسش نظرسنجی":["Poll question","Pregunta de la encuesta","Question du sondage","Umfragefrage","投票问题"],
"گزینه اول":["Option one","Opción uno","Option un","Option eins","选项一"],
"گزینه دوم":["Option two","Opción dos","Option deux","Option zwei","选项二"],
"گزینه سوم (اختیاری)":["Option three (optional)","Opción tres (opcional)","Option trois (facultatif)","Option drei (optional)","选项三（可选）"],
"گزینه چهارم (اختیاری)":["Option four (optional)","Opción cuatro (opcional)","Option quatre (facultatif)","Option vier (optional)","选项四（可选）"],
"پیوست کانال":["Channel attachment","Adjunto del canal","Pièce jointe de la chaîne","Kanalanhang","频道附件"],
"در حال بارگذاری نتایج…":["Loading results…","Cargando resultados…","Chargement des résultats…","Ergebnisse werden geladen…","正在加载结果…"],
"ثبت بازدید پست‌ها انجام نشد.":["Post views could not be recorded.","No se pudieron registrar las visualizaciones de las publicaciones.","Les vues des publications n’ont pas pu être enregistrées.","Beitragsaufrufe konnten nicht erfasst werden.","帖子浏览量记录失败。"],
"پیوست‌ها پس از اسکن ClamAV نمایش داده می‌شوند.":["Attachments appear after the ClamAV scan.","Los archivos adjuntos aparecen después del análisis de ClamAV.","Les pièces jointes apparaissent après l’analyse ClamAV.","Anhänge werden nach dem ClamAV-Scan angezeigt.","附件将在 ClamAV 扫描后显示。"],
"برای پیام‌های قدیمی‌تر، دکمهٔ بالای گفتگو را بزن.":["To view older messages, use the button at the top of the conversation.","Para ver mensajes anteriores, pulsa el botón de la parte superior del chat.","Pour afficher les anciens messages, utilisez le bouton en haut de la discussion.","Für ältere Nachrichten nutze die Schaltfläche oben im Chat.","要查看更早的消息，请点击聊天顶部的按钮。"],
"گفت‌وگو بارگذاری نشد:":["Conversation could not be loaded:","No se pudo cargar la conversación:","Impossible de charger la discussion :","Unterhaltung konnte nicht geladen werden:","无法加载聊天："],
"در حال دریافت اطلاعات بازیکن…":["Loading player information…","Cargando información del jugador…","Chargement des informations du joueur…","Spielerinformationen werden geladen…","正在获取玩家信息…"],
"وضعیت دسترسی پیام‌رسان مشخص نشد؛ فعلاً فقط مشاهده مجاز است.":["Messaging access could not be verified; viewing only is allowed for now.","No se pudo verificar el acceso a la mensajería; por ahora solo se permite ver.","L’accès à la messagerie n’a pas pu être vérifié ; seule la consultation est autorisée pour le moment.","Der Nachrichtenzugriff konnte nicht geprüft werden; vorerst ist nur das Anzeigen erlaubt.","无法验证消息权限；目前仅允许查看。"],
"محل نوشتن پیام پیدا نشد.":["Message composer not found.","No se encontró el cuadro para escribir mensajes.","Zone de saisie introuvable.","Nachrichtenfeld nicht gefunden.","未找到消息输入框。"],
"سرویس ترجمه هنوز تنظیم نشده است.":["Translation service is not configured yet.","El servicio de traducción aún no está configurado.","Le service de traduction n’est pas encore configuré.","Der Übersetzungsdienst ist noch nicht eingerichtet.","翻译服务尚未配置。"],
"ترجمه انجام نشد.":["Translation failed.","La traducción no se realizó.","La traduction a échoué.","Übersetzung fehlgeschlagen.","翻译失败。"],
"زبان ترجمه":["Translation language","Idioma de traducción","Langue de traduction","Übersetzungssprache","翻译语言"],
"حالت یک‌بارمشاهده خاموش شد.":["View-once mode disabled.","El modo de una sola visualización está desactivado.","Le mode à vue unique est désactivé.","Einmalansicht deaktiviert.","阅后即焚模式已关闭。"],
"متن استوری (اختیاری)":["Story text (optional)","Texto de historia (opcional)","Texte de la story (facultatif)","Story-Text (optional)","动态文字（可选）"],
"استوری از مخاطب":["Story from contact","Historia del contacto","Story du contact","Story eines Kontakts","联系人动态"],
"بدون متن":["No text","Sin texto","Sans texte","Kein Text","无文字"],
"تماس گروهی PlayVault":["PlayVault group call","Llamada grupal de PlayVault","Appel de groupe PlayVault","PlayVault-Gruppenanruf","PlayVault 群组通话"],
"اتاق تماس آزمایشی ساخته شد، اما SFU و سرویس صادرکنندهٔ توکن هنوز پیکربندی نشده‌اند؛ تماس گروهی فعال نیست.":["A test call room was created, but the SFU and token service are not configured yet; group calling is unavailable.","Se creó una sala de prueba, pero el SFU y el servicio de tokens aún no están configurados; las llamadas grupales no están disponibles.","Une salle d’appel de test a été créée, mais le SFU et le service de jetons ne sont pas configurés ; les appels de groupe sont indisponibles.","Ein Testraum wurde erstellt, aber SFU und Token-Dienst sind noch nicht konfiguriert; Gruppenanrufe sind nicht verfügbar.","已创建测试通话房间，但 SFU 和令牌服务尚未配置；群组通话暂不可用。"],
"ساخت توکن تماس ناموفق بود.":["Could not create call token.","No se pudo crear el token de llamada.","Impossible de créer le jeton d’appel.","Anruf-Token konnte nicht erstellt werden.","无法创建通话令牌。"],
"توکن تماس آماده شد.":["Call token is ready.","El token de llamada está listo.","Le jeton d’appel est prêt.","Anruf-Token ist bereit.","通话令牌已准备就绪。"],
"فایل هنوز اسکن امنیتی نشده است.":["The file has not been security-scanned yet.","El archivo aún no se ha analizado por seguridad.","Le fichier n’a pas encore été analysé pour la sécurité.","Die Datei wurde noch nicht sicherheitsgeprüft.","文件尚未完成安全扫描。"],
"این رسانه قبلاً مشاهده شده یا منقضی شده است.":["This media has already been viewed or has expired.","Este contenido ya se ha visto o ha caducado.","Ce média a déjà été consulté ou a expiré.","Dieses Medium wurde bereits angesehen oder ist abgelaufen.","此媒体已查看或已过期。"],
"دریافت یک‌باره ناموفق بود.":["One-time retrieval failed.","La recuperación única falló.","La récupération unique a échoué.","Einmaliger Abruf fehlgeschlagen.","一次性获取失败。"]
});


Object.assign(rows,{
"دریافت آمار یا گزارش‌ها ناموفق بود:":["Could not load statistics or reports:","No se pudieron cargar las estadísticas o los informes:","Impossible de charger les statistiques ou les rapports :","Statistiken oder Berichte konnten nicht geladen werden:","无法加载统计数据或报告："],
"کل گزارش‌های قابل مشاهده:":["Total visible reports:","Total de informes visibles:","Total des rapports visibles :","Sichtbare Berichte insgesamt:","可见报告总数："],
"فهرست زیر شامل":["The list below contains","La lista siguiente contiene","La liste ci-dessous contient","Die folgende Liste enthält","下面的列表包含"],
"گزارشی برای نمایش وجود ندارد.":["There are no reports to display.","No hay informes para mostrar.","Aucun rapport à afficher.","Keine Berichte zum Anzeigen vorhanden.","没有可显示的报告。"],
"پاسخ سرور بیش از حد طول کشید؛ اتصال را بررسی کن و دوباره تلاش کن.":["The server took too long to respond. Check your connection and try again.","El servidor tardó demasiado en responder. Comprueba tu conexión e inténtalo de nuevo.","Le serveur a mis trop de temps à répondre. Vérifiez votre connexion et réessayez.","Der Server hat zu lange gebraucht. Prüfe deine Verbindung und versuche es erneut.","服务器响应超时。请检查网络连接后重试。"],
"سرویس PlayVault موقتاً با مشکل روبه‌رو شده است؛ چند لحظه بعد دوباره تلاش کن.":["PlayVault is temporarily experiencing an issue. Please try again shortly.","PlayVault tiene un problema temporal. Vuelve a intentarlo en unos instantes.","PlayVault rencontre un problème temporaire. Veuillez réessayer dans un instant.","Bei PlayVault ist vorübergehend ein Problem aufgetreten. Bitte versuche es gleich erneut.","PlayVault 暂时出现问题，请稍后重试。"],
"مورد درخواستی پیدا نشد یا دیگر در دسترس نیست.":["The requested item was not found or is no longer available.","No se encontró el elemento solicitado o ya no está disponible.","L’élément demandé est introuvable ou n’est plus disponible.","Der angeforderte Eintrag wurde nicht gefunden oder ist nicht mehr verfügbar.","未找到请求的项目，或该项目已不可用。"]
});


Object.assign(rows,{
"فایل انتخاب شده ·":["Selected file ·","Archivo seleccionado ·","Fichier sélectionné ·","Ausgewählte Datei ·","已选文件 ·"],
"حداکثر ۵ فایل، هرکدام تا ۲۵ مگابایت":["Up to 5 files, each up to 25 MB","Máximo 5 archivos, hasta 25 MB cada uno","Jusqu’à 5 fichiers, 25 Mo chacun","Bis zu 5 Dateien mit jeweils maximal 25 MB","最多 5 个文件，每个最大 25 MB"],
"آدرس پیش‌نمایش فایل معتبر نیست.":["The file preview URL is invalid.","La URL de vista previa del archivo no es válida.","L’URL d’aperçu du fichier n’est pas valide.","Die Vorschau-URL der Datei ist ungültig.","文件预览链接无效。"],
"ثبت یک‌بارمشاهده ناموفق بود.":["Could not save view-once media.","No se pudo guardar el contenido de una sola visualización.","Impossible d’enregistrer le média à vue unique.","Einmalansicht-Medium konnte nicht gespeichert werden.","无法保存阅后即焚媒体。"],
"رسانهٔ یک‌بارمشاهده ثبت شد؛ پس از اسکن امنیتی فقط یک‌بار از سرور تحویل می‌شود.":["View-once media was saved; after security scanning, it will be delivered from the server only once.","El contenido de una sola visualización se guardó; tras el análisis de seguridad, el servidor lo entregará una sola vez.","Le média à vue unique a été enregistré ; après l’analyse de sécurité, il ne sera livré qu’une seule fois par le serveur.","Einmalansicht-Medium gespeichert; nach der Sicherheitsprüfung wird es nur einmal vom Server bereitgestellt.","阅后即焚媒体已保存；安全扫描后，服务器只会交付一次。"],
"پیام ثبت شد؛ رسانه پس از اسکن امنیتی برای طرفین قابل مشاهده می‌شود.":["Message saved; the media will be visible to both participants after security scanning.","Mensaje guardado; el contenido será visible para ambas partes después del análisis de seguridad.","Message enregistré ; le média sera visible par les deux participants après l’analyse de sécurité.","Nachricht gespeichert; das Medium ist nach der Sicherheitsprüfung für beide sichtbar.","消息已保存；媒体通过安全扫描后双方均可查看。"],
"پیام در سرور ثبت شده، اما تازه‌سازی گفتگو ناموفق بود. دوباره گفتگو را بارگذاری کن.":["The message was saved on the server, but the conversation could not refresh. Reload the conversation.","El mensaje se guardó en el servidor, pero no se pudo actualizar la conversación. Vuelve a cargarla.","Le message a été enregistré sur le serveur, mais la discussion n’a pas pu être actualisée. Rechargez-la.","Die Nachricht wurde auf dem Server gespeichert, aber der Chat konnte nicht aktualisiert werden. Lade ihn erneut.","消息已保存到服务器，但聊天未能刷新。请重新加载聊天。"],
"انتخاب واکنش":["Choose a reaction","Elegir una reacción","Choisir une réaction","Reaktion auswählen","选择回应"],
"جست‌وجوی ایموجی":["Search emoji","Buscar emoji","Rechercher un emoji","Emoji suchen","搜索表情"],
"ثبت واکنش ناموفق بود:":["Could not save reaction:","No se pudo guardar la reacción:","Impossible d’enregistrer la réaction :","Reaktion konnte nicht gespeichert werden:","无法保存回应："],
"این پیام فقط از فهرست شما حذف شود؟":["Remove this message only from your list?","¿Eliminar este mensaje solo de tu lista?","Supprimer ce message uniquement de votre liste ?","Diese Nachricht nur aus deiner Liste entfernen?","仅从你的列表中移除此消息？"],
"حذف پیام انجام نشد:":["Could not delete message:","No se pudo eliminar el mensaje:","Impossible de supprimer le message :","Nachricht konnte nicht gelöscht werden:","无法删除消息："],
"جست‌وجوی گفت‌وگو یا نام بازیکن":["Search conversations or player names","Buscar conversaciones o nombres de jugadores","Rechercher des discussions ou des noms de joueurs","Chats oder Spielernamen suchen","搜索聊天或玩家名称"],
"پیام بدون متن":["Message without text","Mensaje sin texto","Message sans texte","Nachricht ohne Text","无文字消息"],
"فقط همین پیام انتخاب‌شده ارسال می‌شود.":["Only the selected message will be sent.","Solo se enviará el mensaje seleccionado.","Seul le message sélectionné sera envoyé.","Nur die ausgewählte Nachricht wird gesendet.","仅发送选中的消息。"],
"فوروارد ناموفق بود:":["Forwarding failed:","Error al reenviar:","Échec du transfert :","Weiterleiten fehlgeschlagen:","转发失败："],
"برداشتن سنجاق":["Unpin","Desfijar","Désépingler","Loslösen","取消置顶"],
"برداشتن سنجاق ناموفق بود:":["Could not unpin:","No se pudo quitar la fijación:","Impossible de désépingler :","Konnte nicht gelöst werden:","取消置顶失败："],
"گفتگو از سنجاق برداشته شد.":["Conversation unpinned.","Se quitó la conversación de los fijados.","Discussion désépinglée.","Chat wurde gelöst.","聊天已取消置顶。"],
"گفتگو در بالای فهرست سنجاق شد.":["Conversation pinned to the top.","Conversación fijada en la parte superior.","Discussion épinglée en haut.","Chat oben angeheftet.","聊天已置顶。"],
"سنجاق گفتگو ناموفق بود:":["Could not pin conversation:","No se pudo fijar la conversación:","Impossible d’épingler la discussion :","Chat konnte nicht angeheftet werden:","置顶聊天失败："],
"ابتدا یک پیام در این گفتگو ارسال کن.":["Send a message in this conversation first.","Envía primero un mensaje en esta conversación.","Envoyez d’abord un message dans cette discussion.","Sende zuerst eine Nachricht in diesem Chat.","请先在此聊天中发送一条消息。"],
"زمان حذف خودکار معتبر نیست.":["The auto-delete duration is invalid.","La duración de eliminación automática no es válida.","La durée de suppression automatique n’est pas valide.","Die automatische Löschdauer ist ungültig.","自动删除时长无效。"],
"حذف خودکار خاموش شد.":["Auto-delete disabled.","Se desactivó la eliminación automática.","Suppression automatique désactivée.","Automatisches Löschen deaktiviert.","自动删除已关闭。"],
"پیام‌های جدید این گفتگو پس از زمان انتخاب‌شده برای هر دو طرف حذف می‌شوند.":["New messages in this conversation will be deleted for both participants after the selected period.","Los mensajes nuevos de esta conversación se eliminarán para ambos participantes después del periodo seleccionado.","Les nouveaux messages de cette discussion seront supprimés pour les deux participants après la durée choisie.","Neue Nachrichten in diesem Chat werden nach dem ausgewählten Zeitraum für beide gelöscht.","此聊天的新消息将在所选时间后对双方删除。"],
"تنظیم حذف خودکار ناموفق بود:":["Could not set auto-delete:","No se pudo configurar la eliminación automática:","Impossible de configurer la suppression automatique :","Automatisches Löschen konnte nicht eingestellt werden:","设置自动删除失败："],
"آرشیو انجام نشد:":["Archiving failed:","No se pudo archivar:","Échec de l’archivage :","Archivieren fehlgeschlagen:","归档失败："],
"ابتدا یک گفتگو را باز کن.":["Open a conversation first.","Abre primero una conversación.","Ouvrez d’abord une discussion.","Öffne zuerst einen Chat.","请先打开一个聊天。"],
"تمام پیام‌های این گفتگو فقط از حساب تو مخفی شوند؟ برای طرف مقابل حذف نمی‌شوند. این کار قابل بازگردانی نیست.":["Hide all messages in this conversation from your account only? They will not be deleted for the other participant. This cannot be undone.","¿Ocultar todos los mensajes de esta conversación solo de tu cuenta? No se eliminarán para la otra persona. Esta acción no se puede deshacer.","Masquer tous les messages de cette discussion uniquement pour votre compte ? Ils ne seront pas supprimés pour l’autre participant. Cette action est irréversible.","Alle Nachrichten dieses Chats nur in deinem Konto ausblenden? Für die andere Person werden sie nicht gelöscht. Dies kann nicht rückgängig gemacht werden.","仅在你的账户中隐藏此聊天的所有消息？不会为对方删除。此操作无法撤销。"],
"تاریخچه برای حساب تو پاک شد. پیام‌ها برای طرف مقابل باقی می‌مانند.":["History was cleared for your account. Messages remain for the other participant.","Se borró el historial de tu cuenta. Los mensajes permanecen para la otra persona.","L’historique a été effacé pour votre compte. Les messages restent visibles pour l’autre participant.","Der Verlauf wurde für dein Konto gelöscht. Die Nachrichten bleiben für die andere Person erhalten.","你的账户聊天记录已清除。对方仍可看到消息。"],
"پاک‌کردن تاریخچه کامل نشد:":["Could not clear history:","No se pudo borrar el historial:","Impossible d’effacer l’historique :","Verlauf konnte nicht gelöscht werden:","清除记录失败："],
"تغییر اعلان انجام نشد:":["Could not change notification settings:","No se pudo cambiar la configuración de notificaciones:","Impossible de modifier les notifications :","Benachrichtigungseinstellungen konnten nicht geändert werden:","更改通知设置失败："],
"ضبط صوت در این مرورگر پشتیبانی نمی‌شود.":["Audio recording is not supported in this browser.","Este navegador no admite la grabación de audio.","L’enregistrement audio n’est pas pris en charge par ce navigateur.","Audioaufnahme wird in diesem Browser nicht unterstützt.","此浏览器不支持录音。"],
"پیام صوتی آماده ارسال است.":["Voice message is ready to send.","El mensaje de voz está listo para enviarse.","Le message vocal est prêt à être envoyé.","Sprachnachricht kann gesendet werden.","语音消息已准备好发送。"],
"دسترسی میکروفون یا ضبط صوت ممکن نشد:":["Microphone or audio recording access failed:","No se pudo acceder al micrófono o grabar audio:","Accès au microphone ou enregistrement audio impossible :","Zugriff auf Mikrofon oder Audioaufnahme fehlgeschlagen:","无法访问麦克风或录音："],
"ضبط ویدئو در این مرورگر پشتیبانی نمی‌شود.":["Video recording is not supported in this browser.","Este navegador no admite la grabación de vídeo.","L’enregistrement vidéo n’est pas pris en charge par ce navigateur.","Videoaufnahme wird in diesem Browser nicht unterstützt.","此浏览器不支持录像。"],
"ویدئوی گرد آماده ارسال است.":["Round video is ready to send.","El vídeo circular está listo para enviarse.","La vidéo ronde est prête à être envoyée.","Rundvideo kann gesendet werden.","圆形视频已准备好发送。"],
"دسترسی دوربین یا میکروفون ممکن نشد:":["Could not access the camera or microphone:","No se pudo acceder a la cámara o al micrófono:","Impossible d’accéder à la caméra ou au microphone :","Kamera oder Mikrofon konnten nicht verwendet werden:","无法访问摄像头或麦克风："],
"بازیکن در حال تماس با تو است.":["A player is calling you.","Un jugador te está llamando.","Un joueur vous appelle.","Ein Spieler ruft dich an.","有玩家正在呼叫你。"],
"تماس منقضی شد.":["The call expired.","La llamada ha caducado.","L’appel a expiré.","Der Anruf ist abgelaufen.","通话已过期。"],
"برقراری تماس ناموفق بود:":["Could not start the call:","No se pudo iniciar la llamada:","Impossible de démarrer l’appel :","Anruf konnte nicht gestartet werden:","无法发起通话："],
"تماس برقرار است.":["Call connected.","Llamada conectada.","Appel connecté.","Anruf verbunden.","通话已接通。"],
"اتصال زنده ناپایدار است؛ تلاش پشتیبان فعال شد.":["The live connection is unstable; a fallback attempt has started.","La conexión en directo es inestable; se ha iniciado un intento alternativo.","La connexion en direct est instable ; une tentative de secours a été lancée.","Die Live-Verbindung ist instabil; ein Ersatzversuch wurde gestartet.","实时连接不稳定；已启动备用连接尝试。"],
"برای دیدن تاریخچه وارد حساب شو.":["Sign in to view history.","Inicia sesión para ver el historial.","Connectez-vous pour voir l’historique.","Melde dich an, um den Verlauf anzuzeigen.","登录以查看记录。"],
"بی‌پاسخ":["Missed","Sin respuesta","Sans réponse","Verpasst","未接"],
"پاسخ داده‌شده":["Answered","Respondida","Répondu","Angenommen","已接听"],
"ردشده":["Declined","Rechazada","Refusé","Abgelehnt","已拒绝"],
"پایان‌یافته":["Ended","Finalizada","Terminé","Beendet","已结束"],
"دریافت از سرور ناموفق بود.":["Could not retrieve from the server.","No se pudo obtener del servidor.","Impossible de récupérer depuis le serveur.","Abruf vom Server fehlgeschlagen.","无法从服务器获取。"],
"در حال دریافت امن…":["Secure retrieval in progress…","Recuperación segura en curso…","Récupération sécurisée en cours…","Sicherer Abruf läuft…","正在安全获取…"],
"بستن و پایان مشاهده":["Close and end viewing","Cerrar y finalizar la visualización","Fermer et terminer la consultation","Schließen und Anzeige beenden","关闭并结束查看"],
"رسانهٔ یک‌بارمشاهده":["View-once media","Contenido de una sola visualización","Média à vue unique","Einmalansicht-Medium","阅后即焚媒体"]
});


Object.assign(rows,{
"شروع گفتگو":["Start chat","Iniciar chat","Démarrer la discussion","Chat starten","开始聊天"],
"فوروارد همین پیام":["Forward this message","Reenviar este mensaje","Transférer ce message","Diese Nachricht weiterleiten","转发此消息"],
"حذف برای همه":["Delete for everyone","Eliminar para todos","Supprimer pour tout le monde","Für alle löschen","为所有人删除"],
"گفت‌وگویی پیدا نشد.":["No conversation found.","No se encontró ninguna conversación.","Aucune discussion trouvée.","Keine Unterhaltung gefunden.","未找到聊天。"],
"رفتن به پیام":["Go to message","Ir al mensaje","Aller au message","Zur Nachricht","转到消息"],
"از دست‌رفته":["Missed","Perdida","Manqué","Verpasst","未接"],
"↗ خروجی":["↗ Outgoing","↗ Saliente","↗ Sortant","↗ Ausgehend","↗ 呼出"],
"↙ ورودی":["↙ Incoming","↙ Entrante","↙ Entrant","↙ Eingehend","↙ 呼入"],
"آخرین":["Last","Último","Dernier","Letzter","最近"],
"تماس":["Call","Llamada","Appel","Anruf","通话"],
"بارگذاری تاریخچه ناموفق بود:":["Could not load history:","No se pudo cargar el historial:","Impossible de charger l’historique :","Verlauf konnte nicht geladen werden:","无法加载记录："],
"ابتدا یک گفت‌وگو باز کن.":["Open a conversation first.","Abre primero una conversación.","Ouvrez d’abord une discussion.","Öffne zuerst einen Chat.","请先打开一个聊天。"],
"تماس در این مرورگر پشتیبانی نمی‌شود.":["Calls are not supported in this browser.","Este navegador no admite llamadas.","Les appels ne sont pas pris en charge par ce navigateur.","Anrufe werden in diesem Browser nicht unterstützt.","此浏览器不支持通话。"],
"در انتظار پاسخ بازیکن…":["Waiting for the player to answer…","Esperando a que responda el jugador…","En attente de la réponse du joueur…","Warte auf die Antwort des Spielers…","等待玩家接听…"],
"شروع تماس ممکن نشد:":["Could not start the call:","No se pudo iniciar la llamada:","Impossible de démarrer l’appel :","Anruf konnte nicht gestartet werden:","无法开始通话："],
"اشتراک صفحه متوقف شد.":["Screen sharing stopped.","Se detuvo la pantalla compartida.","Le partage d’écran est arrêté.","Bildschirmfreigabe gestoppt.","屏幕共享已停止。"],
"جریان تصویر صفحه دریافت نشد.":["No screen video stream was received.","No se recibió el flujo de vídeo de pantalla.","Aucun flux vidéo de l’écran n’a été reçu.","Es wurde kein Bildschirm-Videostream empfangen.","未收到屏幕视频流。"],
"اشتراک صفحه پایان یافت.":["Screen sharing ended.","Finalizó la pantalla compartida.","Le partage d’écran est terminé.","Bildschirmfreigabe beendet.","屏幕共享已结束。"],
"اشتراک صفحه فعال است؛ برای توقف دوباره دکمه را بزن.":["Screen sharing is active. Press the button again to stop.","La pantalla se está compartiendo. Pulsa el botón de nuevo para detenerla.","Le partage d’écran est actif. Appuyez à nouveau sur le bouton pour l’arrêter.","Bildschirmfreigabe ist aktiv. Drücke die Taste erneut, um sie zu beenden.","屏幕共享已开启；再次点击按钮即可停止。"],
"اشتراک صفحه انجام نشد:":["Screen sharing failed:","No se pudo compartir la pantalla:","Échec du partage d’écran :","Bildschirmfreigabe fehlgeschlagen:","屏幕共享失败："],
"تنظیم حریم خصوصی در دسترس نیست":["Privacy settings are unavailable","La configuración de privacidad no está disponible","Les paramètres de confidentialité sont indisponibles","Datenschutzeinstellungen sind nicht verfügbar","隐私设置不可用"],
"تغییر حریم خصوصی ناموفق بود:":["Could not change privacy settings:","No se pudo cambiar la privacidad:","Impossible de modifier les paramètres de confidentialité :","Datenschutzeinstellungen konnten nicht geändert werden:","更改隐私设置失败："],
"فقط فرستنده می‌تواند دسترسی پیوست را تغییر دهد.":["Only the sender can change attachment access.","Solo el remitente puede cambiar el acceso al archivo adjunto.","Seul l’expéditeur peut modifier l’accès à la pièce jointe.","Nur der Absender kann den Anhangszugriff ändern.","只有发送者可以更改附件访问权限。"],
"دسترسی همه گیرندگان به فایل‌های این پیام لغو شود؟ لینک‌های قبلی حداکثر تا ۶۰ ثانیه دیگر منقضی می‌شوند.":["Revoke all recipients’ access to this message’s files? Previous links will expire within 60 seconds.","¿Revocar el acceso de todos los destinatarios a los archivos de este mensaje? Los enlaces anteriores caducarán en un máximo de 60 segundos.","Révoquer l’accès de tous les destinataires aux fichiers de ce message ? Les anciens liens expireront dans les 60 secondes.","Den Zugriff aller Empfänger auf die Dateien dieser Nachricht widerrufen? Frühere Links laufen innerhalb von 60 Sekunden ab.","撤销所有收件人对该消息文件的访问权限？之前的链接将在最多 60 秒内失效。"],
"سرور تغییر دسترسی را تأیید نکرد.":["The server did not confirm the access change.","El servidor no confirmó el cambio de acceso.","Le serveur n’a pas confirmé la modification d’accès.","Der Server hat die Zugriffsänderung nicht bestätigt.","服务器未确认访问权限更改。"],
"دسترسی پیوست دوباره فعال شد.":["Attachment access was restored.","Se restableció el acceso al archivo adjunto.","L’accès à la pièce jointe a été rétabli.","Der Anhangszugriff wurde wieder aktiviert.","附件访问权限已恢复。"],
"دسترسی پیوست برای همه لغو شد.":["Attachment access was revoked for everyone.","Se revocó el acceso al archivo adjunto para todos.","L’accès à la pièce jointe a été révoqué pour tous.","Der Anhangszugriff wurde für alle widerrufen.","已撤销所有人的附件访问权限。"],
"تغییر دسترسی ناموفق بود:":["Could not change access:","No se pudo cambiar el acceso:","Impossible de modifier l’accès :","Zugriff konnte nicht geändert werden:","更改访问权限失败："],
"پیکربندی امن بارگذاری در دسترس نیست.":["Secure upload configuration is unavailable.","La configuración de carga segura no está disponible.","La configuration de téléversement sécurisé est indisponible.","Die sichere Upload-Konfiguration ist nicht verfügbar.","安全上传配置不可用。"],
"اتصال امن بارگذاری الزامی است.":["A secure upload connection is required.","Se requiere una conexión de carga segura.","Une connexion de téléversement sécurisée est requise.","Eine sichere Upload-Verbindung ist erforderlich.","必须使用安全上传连接。"],
"نام مخاطبی که می‌خواهی با رضایت خودت به اشتراک بگذاری:":["Contact name you want to share with, with your consent:","Nombre del contacto con quien deseas compartirlo, con tu consentimiento:","Nom du contact avec qui vous souhaitez partager, avec son accord :","Name des Kontakts, mit dem du es freiwillig teilen möchtest:","你希望在自愿同意下分享给的联系人姓名："],
"فایل‌های بعدی با تحویل یک‌بارهٔ سرور ارسال می‌شوند؛ پس از اسکن امنیتی.":["Future files will use one-time server delivery after security scanning.","Los próximos archivos se entregarán una sola vez desde el servidor tras el análisis de seguridad.","Les prochains fichiers seront livrés une seule fois par le serveur après analyse de sécurité.","Künftige Dateien werden nach der Sicherheitsprüfung einmalig vom Server bereitgestellt.","后续文件将在安全扫描后由服务器一次性交付。"],
"شناسهٔ کاربرها، جداشده با ویرگول":["User IDs, separated by commas","IDs de usuario, separados por comas","Identifiants utilisateur, séparés par des virgules","Benutzer-IDs, durch Kommas getrennt","用户 ID，以逗号分隔"],
"· پایان":["· End","· Fin","· Fin","· Ende","· 结束"],
"استوری":["Story","Historia","Story","Story","动态"],
"· آخرین فعالیت":["· Last activity","· Última actividad","· Dernière activité","· Letzte Aktivität","· 最近活动"],
"لغو دسترسی":["Revoke access","Revocar acceso","Révoquer l’accès","Zugriff widerrufen","撤销访问权限"],
"دسترسی این دستگاه در PlayVault لغو شود؟":["Revoke this device’s access to PlayVault?","¿Revocar el acceso de este dispositivo a PlayVault?","Révoquer l’accès de cet appareil à PlayVault ?","Den Zugriff dieses Geräts auf PlayVault widerrufen?","撤销此设备对 PlayVault 的访问权限？"],
"دستگاه فعلی لغو شد؛ دوباره وارد شو.":["This device was revoked. Sign in again.","Se revocó este dispositivo. Inicia sesión de nuevo.","Cet appareil a été révoqué. Reconnectez-vous.","Dieses Gerät wurde widerrufen. Melde dich erneut an.","当前设备已撤销，请重新登录。"],
"این دستگاه قبلاً لغو شده است؛ برای امنیت از مالک بخواه دوباره مجازش کند.":["This device was already revoked. For security, ask the owner to authorize it again.","Este dispositivo ya fue revocado. Por seguridad, pide al propietario que lo autorice de nuevo.","Cet appareil a déjà été révoqué. Pour votre sécurité, demandez au propriétaire de l’autoriser à nouveau.","Dieses Gerät wurde bereits widerrufen. Bitte den Eigentümer aus Sicherheitsgründen um erneute Freigabe.","此设备已被撤销。为安全起见，请联系所有者重新授权。"],
"دسترسی این دستگاه فعال نیست.":["This device does not have active access.","Este dispositivo no tiene acceso activo.","Cet appareil ne dispose pas d’un accès actif.","Dieses Gerät hat keinen aktiven Zugriff.","此设备没有有效访问权限。"],
"دسترسی این دستگاه لغو شد؛ از حساب خارج شدی.":["This device’s access was revoked; you have been signed out.","Se revocó el acceso de este dispositivo; se cerró tu sesión.","L’accès de cet appareil a été révoqué ; vous avez été déconnecté.","Der Zugriff dieses Geräts wurde widerrufen; du wurdest abgemeldet.","此设备的访问权限已撤销；你已退出账户。"],
"ترجمه ناموفق بود.":["Translation failed.","La traducción falló.","La traduction a échoué.","Übersetzung fehlgeschlagen.","翻译失败。"]
});


Object.assign(rows,{
"مرکز فرماندهی و دستیار ارشد مالک":["Owner command center and senior assistant","Centro de mando y asistente principal del propietario","Centre de commande et assistant principal du propriétaire","Eigentümer-Kommandozentrale und leitender Assistent","所有者指挥中心与高级助手"],
"گزارش‌ها و حافظهٔ مرکزی PlayVault":["PlayVault reports and central memory","Informes y memoria central de PlayVault","Rapports et mémoire centrale de PlayVault","PlayVault-Berichte und zentrales Gedächtnis","PlayVault 报告与中央记忆"],
"با موتور محلی PlayVault، گزارش‌های عملیاتی و فایل‌های کد عمومی GitHub را فقط‌خواندنی دسته‌بندی و تحلیل می‌کنم؛ بدون اتصال به OpenAI و Groq.":["Using PlayVault’s local engine, I organize and analyze operational reports and public GitHub code files in read-only mode, without connecting to OpenAI or Groq.","Con el motor local de PlayVault, organizo y analizo en modo de solo lectura los informes operativos y los archivos de código público de GitHub, sin conectarme a OpenAI ni Groq.","Avec le moteur local de PlayVault, je classe et analyse en lecture seule les rapports opérationnels et les fichiers de code publics de GitHub, sans connexion à OpenAI ni Groq.","Mit der lokalen PlayVault-Engine ordne und analysiere ich Betriebsberichte und öffentliche GitHub-Code-Dateien schreibgeschützt, ohne Verbindung zu OpenAI oder Groq.","使用 PlayVault 本地引擎，以只读方式整理和分析运行报告及 GitHub 公开代码文件，不连接 OpenAI 或 Groq。"],
"در حال بررسی نشست و مالکیت حساب…":["Checking account session and ownership…","Comprobando la sesión y la titularidad de la cuenta…","Vérification de la session et de la propriété du compte…","Kontositzung und Eigentümerstatus werden geprüft…","正在检查账户会话和所有权…"],
"تأیید دومرحله‌ای مالک":["Owner two-factor verification","Verificación en dos pasos del propietario","Vérification en deux étapes du propriétaire","Zwei-Faktor-Bestätigung des Eigentümers","所有者双重验证"],
"برای دیدن گزارش‌های خصوصی، تأیید TOTP لازم است. کد برنامهٔ Authenticator را وارد کن.":["TOTP verification is required to view private reports. Enter the code from your authenticator app.","Se requiere verificación TOTP para ver informes privados. Introduce el código de tu aplicación de autenticación.","Une vérification TOTP est nécessaire pour consulter les rapports privés. Saisissez le code de votre application d’authentification.","Zum Anzeigen privater Berichte ist eine TOTP-Bestätigung erforderlich. Gib den Code deiner Authenticator-App ein.","查看私人报告需要 TOTP 验证。请输入身份验证器应用中的代码。"],
"کد یک‌بارمصرف":["One-time code","Código de un solo uso","Code à usage unique","Einmalcode","一次性验证码"],
"تأیید و ورود":["Verify and sign in","Verificar e iniciar sesión","Vérifier et se connecter","Bestätigen und anmelden","验证并登录"],
"گزارش:":["Report:","Informe:","Rapport :","Bericht:","报告："],
"گفت‌وگوی تازه شروع شد. تاریخچهٔ قبلی این مرورگر پاک شد.":["A new chat has started. Previous browser history was cleared.","Se inició un nuevo chat. Se borró el historial anterior de este navegador.","Une nouvelle discussion a commencé. L’historique précédent de ce navigateur a été effacé.","Ein neuer Chat wurde gestartet. Der vorherige Browserverlauf wurde gelöscht.","新聊天已开始。此浏览器中的旧记录已清除。"],
"گفت‌وگوی تازه آماده است.":["New chat is ready.","El nuevo chat está listo.","La nouvelle discussion est prête.","Neuer Chat ist bereit.","新聊天已准备就绪。"]
});


Object.assign(rows,{
"رایگان":["Free","Gratis","Gratuit","Kostenlos","免费"],
"پولی":["Paid","De pago","Payant","Kostenpflichtig","付费"],
"حداقل ۳ از ۵":["At least 3 out of 5","Al menos 3 de 5","Au moins 3 sur 5","Mindestens 3 von 5","至少 3/5"],
"حداقل ۴ از ۵":["At least 4 out of 5","Al menos 4 de 5","Au moins 4 sur 5","Mindestens 4 von 5","至少 4/5"],
"حداقل ۴٫۵ از ۵":["At least 4.5 out of 5","Al menos 4,5 de 5","Au moins 4,5 sur 5","Mindestens 4,5 von 5","至少 4.5/5"],
"هر امتیازی":["Any rating","Cualquier puntuación","Toutes les notes","Jede Bewertung","任何评分"],
"نام":["Name","Nombre","Nom","Name","名称"],
"ژانر":["Genre","Género","Genre","Genre","类型"],
"امتیاز کاربران":["User rating","Valoración de usuarios","Note des utilisateurs","Nutzerbewertung","用户评分"],
"محبوبیت سرور":["Server popularity","Popularidad del servidor","Popularité sur le serveur","Serverbeliebtheit","服务器热度"],
"فقط دستگاه من":["My device only","Solo mi dispositivo","Mon appareil uniquement","Nur mein Gerät","仅我的设备"],
"همه":["All","Todos","Tous","Alle","全部"],
"خوانده‌نشده":["Unread","No leído","Non lu","Ungelesen","未读"],
"جدیدترین":["Newest","Más recientes","Plus récents","Neueste","最新"],
"سنجاق‌شده":["Pinned","Fijado","Épinglé","Angeheftet","已置顶"],
"← گفتگوها":["← Conversations","← Conversaciones","← Discussions","← Chats","← 聊天"],
"حذف پیام":["Delete message","Eliminar mensaje","Supprimer le message","Nachricht löschen","删除消息"],
"ارسال":["Send","Enviar","Envoyer","Senden","发送"],
"پیام عمومی...":["Public message…","Mensaje público…","Message public…","Öffentliche Nachricht…","公开消息…"],
"بارگذاری پیام‌ها":["Load messages","Cargar mensajes","Charger les messages","Nachrichten laden","加载消息"],
"دسته:":["Category:","Categoría:","Catégorie :","Kategorie:","类别："],
"حذف پست":["Delete post","Eliminar publicación","Supprimer la publication","Beitrag löschen","删除帖子"],
"پیوستن با دعوت‌نامه":["Join by invitation","Unirse por invitación","Rejoindre sur invitation","Per Einladung beitreten","通过邀请加入"],
"جست‌وجو: خنده، سلام، بازی…":["Search: laugh, hello, game…","Buscar: risa, hola, juego…","Rechercher : rire, salut, jeu…","Suchen: Lachen, Hallo, Spiel…","搜索：笑声、你好、游戏…"],
"اتصال امن آماده نیست؛ دوباره وارد شو.":["Secure connection is not ready; sign in again.","La conexión segura no está lista; vuelve a iniciar sesión.","La connexion sécurisée n’est pas prête ; reconnectez-vous.","Sichere Verbindung nicht bereit; melde dich erneut an.","安全连接尚未就绪；请重新登录。"]
});


Object.assign(rows,{
"گفتگو بارگذاری نشد: مشکل ارتباط با سرور":["Conversation could not be loaded: server connection problem","No se pudo cargar la conversación: problema de conexión con el servidor","La conversation n’a pas pu être chargée : problème de connexion au serveur","Chat konnte nicht geladen werden: Verbindungsproblem zum Server","无法加载聊天：服务器连接问题"],
"گفتگو بارگذاری نشد:":["Conversation could not be loaded:","No se pudo cargar la conversación:","Impossible de charger la conversation :","Chat konnte nicht geladen werden:","无法加载对话："],
"به PlayVault خوش آمدی،":["Welcome to PlayVault,","Te damos la bienvenida a PlayVault,","Bienvenue sur PlayVault,","Willkommen bei PlayVault,","欢迎来到 PlayVault，"],
"از کتابخانه یک بازی انتخاب کن.":["Choose a game from the library.","Elige un juego de la biblioteca.","Choisis un jeu dans la bibliothèque.","Wähle ein Spiel aus der Bibliothek.","从游戏库中选择一款游戏。"],
"ویترین بازی‌ها":["Game showcase","Vitrina de juegos","Vitrine de jeux","Spielübersicht","游戏展示"],
"اندازه صفحه / DPR":["Screen size / DPR","Tamaño de pantalla / DPR","Taille de l’écran / DPR","Bildschirmgröße / DPR","屏幕尺寸 / DPR"],
"تقریبی":["approximate","aproximado","approximatif","ungefähr","约"],
"کانال‌های عمومی را دنبال کن؛ فقط مالک و مدیران کانال پست منتشر می‌کنند.":["Follow public channels; only the owner and channel admins can publish posts.","Sigue los canales públicos; solo el propietario y los administradores pueden publicar.","Suivez les chaînes publiques ; seuls le propriétaire et les administrateurs peuvent publier.","Folge öffentlichen Kanälen; nur der Eigentümer und Kanaladministratoren dürfen Beiträge veröffentlichen.","关注公开频道；只有所有者和频道管理员可以发布内容。"],
"بازیکنان PlayVault؛ فقط نام نمایشی و تصویر عمومی نمایش داده می‌شود.":["PlayVault players; only display names and public profile pictures are shown.","Jugadores de PlayVault; solo se muestran los nombres visibles y las imágenes públicas.","Joueurs PlayVault ; seuls les noms affichés et les images publiques sont visibles.","PlayVault-Spieler; angezeigt werden nur Anzeigenamen und öffentliche Profilbilder.","PlayVault 玩家；仅显示显示名称和公开头像。"],
"دسترسی این صفحه فقط پس از تأیید نقش مدیر در Supabase فعال می‌شود.":["Access to this page is enabled only after the administrator role is verified in Supabase.","El acceso a esta página solo se habilita después de verificar el rol de administrador en Supabase.","L’accès à cette page n’est activé qu’après vérification du rôle administrateur dans Supabase.","Der Zugriff auf diese Seite wird erst nach Überprüfung der Administratorrolle in Supabase aktiviert.","只有在 Supabase 验证管理员角色后，才能访问此页面。"],
"وضعیت از سرور خوانده می‌شود. تغییر این حالت فقط برای مالک و پس از تأیید دومرحله‌ای مجاز است.":["Status is read from the server. Only the owner may change it after two-step verification.","El estado se obtiene del servidor. Solo el propietario puede cambiarlo tras la verificación en dos pasos.","L’état est lu depuis le serveur. Seul le propriétaire peut le modifier après une vérification en deux étapes.","Der Status wird vom Server gelesen. Nur der Eigentümer darf ihn nach einer Zwei-Schritt-Verifizierung ändern.","状态从服务器读取。只有所有者通过两步验证后才能更改。"],
"در حال بررسی وضعیت…":["Checking status…","Comprobando el estado…","Vérification de l’état…","Status wird geprüft…","正在检查状态…"],
"دسترسی در حال بررسی است.":["Access is being checked.","Se está comprobando el acceso.","L’accès est en cours de vérification.","Der Zugriff wird geprüft.","正在检查访问权限。"],
"🟢 ورودها و کاربران آنلاین":["🟢 Sign-ins and online users","🟢 Inicios de sesión y usuarios en línea","🟢 Connexions et utilisateurs en ligne","🟢 Anmeldungen und Online-Benutzer","🟢 登录记录与在线用户"],
"فقط ورود موفق حساب‌ها؛ همراه با نوع دستگاه، زمان و نشست‌های فعال.":["Only successful account sign-ins, including device type, time, and active sessions.","Solo inicios de sesión correctos, con tipo de dispositivo, hora y sesiones activas.","Uniquement les connexions réussies, avec le type d’appareil, l’heure et les sessions actives.","Nur erfolgreiche Anmeldungen mit Gerätetyp, Uhrzeit und aktiven Sitzungen.","仅显示成功登录记录，包括设备类型、时间和活动会话。"],
"گزارش‌های ثبت‌شده در دیتابیس، مشروط به RLS مدیر.":["Reports stored in the database, subject to administrator RLS policies.","Informes guardados en la base de datos, sujetos a las políticas RLS de administración.","Rapports stockés dans la base de données, soumis aux règles RLS administrateur.","In der Datenbank gespeicherte Berichte gemäß den RLS-Richtlinien für Administratoren.","数据库中保存的报告，受管理员 RLS 策略限制。"],
"پیام‌های قدیمی‌تر از ۷ روز؛ فقط برای مدیر تأییدشده. جست‌وجو در پیام‌های سایت و تلگرام انجام می‌شود و هیچ موردی از سرور حذف نمی‌شود.":["Messages older than 7 days are available only to verified administrators. Search covers website and Telegram messages; nothing is deleted from the server.","Los mensajes de más de 7 días solo están disponibles para administradores verificados. La búsqueda incluye mensajes del sitio y de Telegram; nada se elimina del servidor.","Les messages de plus de 7 jours sont réservés aux administrateurs vérifiés. La recherche couvre le site et Telegram ; rien n’est supprimé du serveur.","Nachrichten älter als 7 Tage sind nur für verifizierte Administratoren verfügbar. Die Suche umfasst Website und Telegram; nichts wird vom Server gelöscht.","超过 7 天的消息仅对已验证管理员开放。搜索涵盖网站和 Telegram 消息；服务器不会删除任何内容。"],
"تغییر نقش، مسدودسازی و حذف حساب از مرورگر انجام نمی‌شود. برای این عملیات به Edge Function مدیریتی با کلید امن سمت سرور نیاز است؛ این نسخه عمداً کنترل محلی ناامن را نمایش نمی‌دهد.":["Role changes, blocking, and account deletion are not performed in the browser. These actions require a secure server-side administrative function; unsafe local controls are intentionally unavailable.","Los cambios de rol, bloqueos y eliminaciones de cuentas no se realizan en el navegador. Requieren una función administrativa segura en el servidor; los controles locales inseguros no están disponibles.","Les changements de rôle, blocages et suppressions de compte ne sont pas effectués dans le navigateur. Ces opérations nécessitent une fonction d’administration sécurisée côté serveur ; les commandes locales non sécurisées sont désactivées.","Rollenänderungen, Sperrungen und Kontolöschungen werden nicht im Browser ausgeführt. Dafür ist eine sichere serverseitige Admin-Funktion erforderlich; unsichere lokale Steuerelemente sind deaktiviert.","角色变更、封禁和账户删除不会在浏览器中执行。这些操作需要安全的服务器端管理函数；不安全的本地控件已禁用。"],
"رمز میان‌بر محلی حذف شده است؛ ورود به ابزارهای مدیریتی فقط با نشست معتبر Supabase و تأیید دومرحله‌ای واقعی انجام می‌شود. کد تأیید در مرورگر ذخیره نمی‌شود.":["The local shortcut password has been removed. Administrative tools require a valid Supabase session and real two-step verification. Verification codes are not stored in the browser.","Se eliminó la contraseña de acceso directo local. Las herramientas administrativas requieren una sesión válida de Supabase y verificación real en dos pasos. Los códigos no se guardan en el navegador.","Le mot de passe de raccourci local a été supprimé. Les outils d’administration exigent une session Supabase valide et une véritable vérification en deux étapes. Les codes ne sont pas stockés dans le navigateur.","Das lokale Schnellzugriffspasswort wurde entfernt. Admin-Tools erfordern eine gültige Supabase-Sitzung und echte Zwei-Schritt-Verifizierung. Bestätigungscodes werden nicht im Browser gespeichert.","本地快捷密码已移除。管理工具需要有效的 Supabase 会话和真正的两步验证。验证码不会存储在浏览器中。"],
"مرکز اطلاع‌رسانی":["Announcements center","Centro de anuncios","Centre d’annonces","Mitteilungszentrum","公告中心"],
"پیام‌های خصوصی ربات (اعضای فعال)":["Bot direct messages (active members)","Mensajes directos del bot (miembros activos)","Messages privés du bot (membres actifs)","Direktnachrichten des Bots (aktive Mitglieder)","机器人私信（活跃成员）"],
"پایش خودکار: تغییر فایل‌های حساس مخزن، تغییرات ساختاری دیتابیس، تغییر فهرست مدیران و رویدادهای حساس ورود را بررسی می‌کند. برای فعال‌شدن هشدارهای Auth باید ذخیره لاگ‌ها در دیتابیس Supabase روشن باشد. برای دریافت هشدار خصوصی تلگرام مدیر، مقدار TELEGRAM_ADMIN_CHAT_ID باید در Edge Function Secrets تنظیم شود. این پایش همه حملات، نفوذها یا اختلالات را تشخیص نمی‌دهد.":["Automated monitoring checks sensitive repository files, database structure changes, administrator-list changes, and critical sign-in events. Auth alerts require logging to be enabled in Supabase. Private Telegram alerts require TELEGRAM_ADMIN_CHAT_ID in Edge Function secrets. This monitoring cannot detect every attack, intrusion, or outage.","La supervisión automática revisa archivos sensibles del repositorio, cambios en la estructura de la base de datos, la lista de administradores y eventos críticos de inicio de sesión. Las alertas de Auth requieren activar los registros en Supabase. Las alertas privadas de Telegram requieren TELEGRAM_ADMIN_CHAT_ID en los secretos de Edge Function. Esta supervisión no detecta todos los ataques, intrusiones o interrupciones.","La surveillance automatique vérifie les fichiers sensibles du dépôt, les changements de structure de la base de données, la liste des administrateurs et les connexions sensibles. Les alertes Auth nécessitent l’activation des journaux dans Supabase. Les alertes Telegram privées nécessitent TELEGRAM_ADMIN_CHAT_ID dans les secrets Edge Function. Cette surveillance ne détecte pas toutes les attaques, intrusions ou pannes.","Die automatische Überwachung prüft sensible Repository-Dateien, Änderungen an der Datenbankstruktur, die Administratorliste und kritische Anmeldeereignisse. Auth-Warnungen erfordern aktivierte Protokollierung in Supabase. Private Telegram-Warnungen benötigen TELEGRAM_ADMIN_CHAT_ID in den Edge-Function-Secrets. Diese Überwachung erkennt nicht jeden Angriff, Eindringversuch oder Ausfall.","自动监控会检查仓库敏感文件、数据库结构变化、管理员列表变化和关键登录事件。Auth 警报需要在 Supabase 中启用日志记录。Telegram 私人警报需要在 Edge Function Secrets 中设置 TELEGRAM_ADMIN_CHAT_ID。此监控无法检测所有攻击、入侵或服务中断。"],
"مرکز رسیدگی":["Review center","Centro de revisión","Centre de suivi","Prüfzentrum","处理中心"],
"نشان Plus":["Plus badge","Insignia Plus","Badge Plus","Plus-Abzeichen","Plus 徽章"],
"برای شروع تجربه Plus":["To start your Plus experience","Para comenzar tu experiencia Plus","Pour commencer votre expérience Plus","Starte dein Plus-Erlebnis","开始 Plus 体验"],
"امکانات Plus":["Plus features","Funciones Plus","Fonctionnalités Plus","Plus-Funktionen","Plus 功能"],
"پس از ثبت سفارش، انتقال کارت‌به‌کارت و ارسال رسید انجام می‌شود. عکس رسید به‌تنهایی اثبات پرداخت نیست و سفارش تا بررسی معتبر در انتظار می‌ماند.":["After placing an order, payment is made by card-to-card transfer and a receipt is submitted. A receipt image alone does not prove payment; the order remains pending until verified.","Tras realizar el pedido, el pago se hace mediante transferencia entre tarjetas y se envía el comprobante. Una imagen del recibo no demuestra por sí sola el pago; el pedido queda pendiente hasta su verificación.","Après la commande, le paiement s’effectue par virement de carte à carte et un reçu est envoyé. Une image du reçu ne prouve pas à elle seule le paiement ; la commande reste en attente jusqu’à vérification.","Nach der Bestellung erfolgt die Zahlung per Kartenüberweisung und der Beleg wird eingereicht. Ein Belegbild allein beweist keine Zahlung; die Bestellung bleibt bis zur Prüfung ausstehend.","下单后通过银行卡转账付款并提交凭证。收据图片本身不能证明付款；订单将在核验前保持待处理状态。"],
"امنیت نهایی به اجرای فایل SQL همراه نسخه و فعال بودن سیاست‌های RLS در Supabase وابسته است. این فایل به‌تنهایی تنظیمات سرور را تغییر نمی‌دهد.":["Final security depends on running the matching SQL file and enabling RLS policies in Supabase. This file alone does not change server settings.","La seguridad final depende de ejecutar el archivo SQL correspondiente y activar las políticas RLS en Supabase. Este archivo por sí solo no cambia la configuración del servidor.","La sécurité finale dépend de l’exécution du fichier SQL correspondant et de l’activation des règles RLS dans Supabase. Ce fichier seul ne modifie pas les paramètres du serveur.","Die endgültige Sicherheit hängt davon ab, die passende SQL-Datei auszuführen und RLS-Richtlinien in Supabase zu aktivieren. Diese Datei allein ändert keine Servereinstellungen.","最终安全性取决于执行对应的 SQL 文件并在 Supabase 中启用 RLS 策略。仅运行此文件不会更改服务器设置。"],
"PlayVault یک کتابخانه و مرکز کشف بازی برای رایانه، اندروید، iPhone، iPad و کنسول‌هاست. هدف ما این است که کاربران بازی‌ها را جست‌وجو و مقایسه کنند، اطلاعات پلتفرم و قیمت را ببینند، به منابع رسمی سازندگان برسند و در صورت وجود مجوز توزیع، فایل بازی را مستقیم از سرور PlayVault دریافت کنند.":["PlayVault is a game library and discovery hub for PC, Android, iPhone, iPad, and consoles. Players can search and compare games, view platform and price details, reach official publisher sources, and download directly from PlayVault when distribution is authorized.","PlayVault es una biblioteca y centro para descubrir juegos en PC, Android, iPhone, iPad y consolas. Permite buscar y comparar juegos, consultar plataformas y precios, visitar fuentes oficiales y descargar desde PlayVault cuando existe autorización de distribución.","PlayVault est une bibliothèque et un centre de découverte de jeux pour PC, Android, iPhone, iPad et consoles. Les joueurs peuvent rechercher et comparer des jeux, consulter les plateformes et les prix, accéder aux sources officielles et télécharger depuis PlayVault lorsque la distribution est autorisée.","PlayVault ist eine Spielebibliothek und Entdeckungsplattform für PC, Android, iPhone, iPad und Konsolen. Spieler können Spiele suchen und vergleichen, Plattform- und Preisinformationen ansehen, offizielle Quellen aufrufen und bei entsprechender Vertriebserlaubnis direkt von PlayVault herunterladen.","PlayVault 是面向 PC、Android、iPhone、iPad 和游戏主机的游戏库与发现中心。玩家可以搜索和比较游戏、查看平台和价格信息、访问发行商官方来源，并在获得分发授权时直接从 PlayVault 下载。"],
"اطلاعات بازی‌ها باید همراه منبع معتبر و تاریخ بررسی قیمت نگهداری شوند. تا زمانی که مجوز میزبانی یک فایل به‌صورت روشن تأیید نشده باشد، PlayVault فقط لینک رسمی بازی را نمایش می‌دهد و فایل غیررسمی یا کرک‌شده منتشر نمی‌کند.":["Game information must include a reliable source and the date prices were checked. Unless file-hosting permission is explicitly confirmed, PlayVault displays only official game links and does not publish unofficial or cracked files.","La información de los juegos debe incluir una fuente fiable y la fecha de revisión de precios. Si no se confirma expresamente el permiso para alojar un archivo, PlayVault solo muestra enlaces oficiales y no publica archivos no oficiales ni modificados.","Les informations sur les jeux doivent inclure une source fiable et la date de vérification des prix. Sans autorisation explicite d’hébergement, PlayVault affiche uniquement les liens officiels et ne publie aucun fichier non officiel ou piraté.","Spieleinformationen müssen eine verlässliche Quelle und das Datum der Preisprüfung enthalten. Ohne ausdrückliche Hosting-Erlaubnis zeigt PlayVault nur offizielle Links und veröffentlicht keine inoffiziellen oder gecrackten Dateien.","游戏信息必须附带可靠来源和价格核查日期。除非明确确认文件托管许可，否则 PlayVault 只显示官方游戏链接，不发布非官方或破解文件。"],
"نسخه فعلی در حال انتقال تدریجی از کاتالوگ قدیمی مرورگر به دیتابیس Supabase است. اطلاعات حساب و امکانات مختلف هنوز به‌طور کامل از ذخیره‌سازی محلی مهاجرت نکرده‌اند؛ بنابراین این نسخه را نباید «کاملاً سروری» دانست.":["This version is gradually moving from the old browser catalog to the Supabase database. Account information and some features have not fully migrated from local storage, so this version should not be considered fully server-based.","Esta versión está migrando gradualmente del antiguo catálogo del navegador a la base de datos de Supabase. La información de cuenta y algunas funciones aún no se han migrado por completo del almacenamiento local; por eso, no debe considerarse totalmente basada en servidor.","Cette version migre progressivement de l’ancien catalogue du navigateur vers la base de données Supabase. Les informations de compte et certaines fonctions n’ont pas encore entièrement quitté le stockage local ; cette version ne doit donc pas être considérée comme entièrement côté serveur.","Diese Version wechselt schrittweise vom alten Browserkatalog zur Supabase-Datenbank. Kontoinformationen und einige Funktionen wurden noch nicht vollständig aus dem lokalen Speicher migriert; die Version ist daher nicht vollständig serverbasiert.","此版本正在从旧版浏览器目录逐步迁移到 Supabase 数据库。账户信息和部分功能尚未完全从本地存储迁移，因此不能视为完全基于服务器。"],
"اطلاعات اصلی بازی‌ها در دیتابیس PlayVault نگهداری می‌شود. فایل‌های مجاز در فضای خصوصی سرور قرار می‌گیرند و دسترسی به آن‌ها با وضعیت حساب و اشتراک PRO کنترل می‌شود. فایل‌های تأییدنشده یا فاقد مجوز، قابل دانلود مستقیم نیستند.":["Core game data is stored in the PlayVault database. Authorized files are kept in private server storage, with access controlled by account status and PRO subscription. Unverified or unlicensed files cannot be downloaded directly.","Los datos principales de los juegos se guardan en la base de datos de PlayVault. Los archivos autorizados se almacenan en un espacio privado del servidor y el acceso depende del estado de la cuenta y de la suscripción PRO. Los archivos no verificados o sin licencia no se pueden descargar directamente.","Les données principales des jeux sont stockées dans la base de données PlayVault. Les fichiers autorisés sont conservés dans un stockage privé du serveur ; l’accès dépend du compte et de l’abonnement PRO. Les fichiers non vérifiés ou sans licence ne sont pas téléchargeables directement.","Spieldaten werden in der PlayVault-Datenbank gespeichert. Zugelassene Dateien liegen im privaten Serverspeicher; der Zugriff hängt vom Kontostatus und PRO-Abonnement ab. Nicht geprüfte oder nicht lizenzierte Dateien können nicht direkt heruntergeladen werden.","游戏核心数据存储在 PlayVault 数据库中。获准的文件保存在服务器私有存储空间，访问权限取决于账户状态和 PRO 订阅。未经验证或未获授权的文件不能直接下载。"],
"رابط PlayVault برای نمایشگرهای دسکتاپ، گوشی‌های Android و iPhone، تبلت‌ها و iPad طراحی می‌شود. امکان نصب نسخه وب (PWA) برای دسترسی سریع وجود دارد.":["The PlayVault interface is designed for desktop screens, Android phones, iPhone, tablets, and iPad. A web app (PWA) can be installed for quick access.","La interfaz de PlayVault está diseñada para ordenadores, teléfonos Android, iPhone, tabletas y iPad. Se puede instalar la aplicación web (PWA) para acceder rápidamente.","L’interface PlayVault est conçue pour les ordinateurs, téléphones Android, iPhone, tablettes et iPad. L’application web (PWA) peut être installée pour un accès rapide.","Die PlayVault-Oberfläche ist für Desktop-Bildschirme, Android-Smartphones, iPhone, Tablets und iPad ausgelegt. Die Web-App (PWA) kann für schnellen Zugriff installiert werden.","PlayVault 界面适配桌面设备、Android 手机、iPhone、平板电脑和 iPad。可安装网页应用（PWA）以便快速访问。"],
"دستگاه شناسایی‌شده:":["Detected device:","Dispositivo detectado:","Appareil détecté :","Erkanntes Gerät:","检测到的设备："],
"ویترین:":["View:","Vista:","Affichage :","Ansicht:","视图："],
"نمایش:":["Display:","Mostrar:","Afficher :","Anzeige:","显示："],
"(0 نظر)":["(0 reviews)","(0 reseñas)","(0 avis)","(0 Bewertungen)","（0 条评价）"],
"حضور در تجربه PlayVault":["Active in the PlayVault experience","Participación en PlayVault","Présence dans l’expérience PlayVault","Aktivität in PlayVault","参与 PlayVault 体验"],
"بارگذاری اتاق‌ها ناموفق بود. · ابتدا migration جامعه NEXT ERA باید روی Supabase اجرا شود.":["Rooms could not be loaded. The NEXT ERA community migration must first be run in Supabase.","No se pudieron cargar las salas. Primero debe ejecutarse en Supabase la migración de la comunidad NEXT ERA.","Impossible de charger les salons. La migration de la communauté NEXT ERA doit d’abord être exécutée dans Supabase.","Räume konnten nicht geladen werden. Zuerst muss die NEXT-ERA-Community-Migration in Supabase ausgeführt werden.","房间加载失败。必须先在 Supabase 中运行 NEXT ERA 社区迁移。"],
"ساخت گروه · نیازمند ۱۰۰ XP":["Create group · requires 100 XP","Crear grupo · requiere 100 XP","Créer un groupe · 100 XP requis","Gruppe erstellen · 100 XP erforderlich","创建群组 · 需要 100 XP"]

});
Object.assign(rows,{"Game showcase؛ انتخاب‌های واقعی برای کشف 🎮":["Game showcase; real picks to explore 🎮","Vitrina de juegos; selecciones para descubrir 🎮","Vitrine de jeux ; des choix à découvrir 🎮","Spielauswahl; echte Empfehlungen zum Entdecken 🎮","游戏展示；精选内容等你探索 🎮"],"ویترین بازی‌ها؛ انتخاب‌های واقعی برای کشف 🎮":["Game showcase; real picks to explore 🎮","Vitrina de juegos; selecciones para descubrir 🎮","Vitrine de jeux ; des choix à découvrir 🎮","Spielauswahl; echte Empfehlungen zum Entdecken 🎮","游戏展示；精选内容等你探索 🎮"]," (تقریبی)":[" (approx.)"," (aprox.)"," (approx.)"," (ca.)","（约）"],"Direct messages ربات (اعضای فعال)":["Bot direct messages (active members)","Mensajes directos del bot (miembros activos)","Messages privés du bot (membres actifs)","Bot-Direktnachrichten (aktive Mitglieder)","机器人私信（活跃成员）"],"نسخه بتا: پرداخت خودکار بانکی فعال نیست. سیستم رسید را ثبت می‌کند اما فعال‌سازی Plus فقط پس از تأیید مدیر در دیتابیس انجام می‌شود.":["Beta version: automatic bank payments are not enabled. Receipts are recorded, but Plus is activated only after an administrator verifies the payment in the database.","Versión beta: los pagos bancarios automáticos no están habilitados. Se registran los comprobantes, pero Plus solo se activa después de que un administrador verifique el pago en la base de datos.","Version bêta : les paiements bancaires automatiques ne sont pas activés. Les reçus sont enregistrés, mais Plus n’est activé qu’après vérification du paiement par un administrateur dans la base de données.","Betaversion: automatische Bankzahlungen sind nicht aktiviert. Belege werden erfasst, aber Plus wird erst nach Prüfung der Zahlung durch einen Administrator in der Datenbank freigeschaltet.","测试版：尚未启用自动银行付款。系统会记录付款凭证，但只有管理员在数据库中核验付款后才会启用 Plus。"],"رابط PlayVault برای نمایشگرهای دسکتاپ، گوشی‌های Android و iPhone، تبلت‌ها و iPad طراحی می‌شود.":["The PlayVault interface is designed for desktop screens, Android phones, iPhone, tablets, and iPad.","La interfaz de PlayVault está diseñada para ordenadores, teléfonos Android, iPhone y tabletas.","L’interface PlayVault est conçue pour les ordinateurs, téléphones Android, iPhone et tablettes.","Die PlayVault-Oberfläche ist für Desktop-Bildschirme, Android-Smartphones, iPhone und Tablets ausgelegt.","PlayVault 界面适配桌面设备、Android 手机、iPhone 和平板电脑。"],"امکان نصب نسخه وب (PWA) برای دسترسی سریع وجود دارد.":["The web app (PWA) can be installed for quick access.","Se puede instalar la aplicación web (PWA) para acceder rápidamente.","L’application web (PWA) peut être installée pour un accès rapide.","Die Web-App (PWA) kann für schnellen Zugriff installiert werden.","可安装网页应用（PWA）以便快速访问。"],"دستگاه شناسایی‌شده: PC":["Detected device: PC","Dispositivo detectado: PC","Appareil détecté : PC","Erkanntes Gerät: PC","检测到的设备：电脑"]});
Object.assign(rows,{"PLAYVAULT · GAME HUB":["PLAYVAULT · GAME HUB","CENTRO DE JUEGOS PLAYVAULT","CENTRE DE JEUX PLAYVAULT","PLAYVAULT-SPIELEZENTRUM","PLAYVAULT 游戏中心"],"The world of games,":["The world of games,","El mundo de los juegos,","L’univers des jeux,","Die Welt der Spiele,","游戏世界，"],"Discover your next game, connect with players, and continue your gaming journey.":["Discover your next game, connect with players, and continue your gaming journey.","Descubre tu próximo juego, conecta con otros jugadores y continúa tu aventura.","Découvrez votre prochain jeu, échangez avec d’autres joueurs et poursuivez votre aventure.","Entdecke dein nächstes Spiel, vernetze dich mit anderen Spielern und setze dein Spielerlebnis fort.","发现下一款游戏，与玩家交流，继续你的游戏旅程。"],"Explore games":["Explore games","Explorar juegos","Explorer les jeux","Spiele entdecken","探索游戏"],"Open community":["Open community","Entrar en la comunidad","Ouvrir la communauté","Community öffnen","进入社区"],"YOUR PLAYVAULT COMMAND CENTER":["YOUR PLAYVAULT COMMAND CENTER","CENTRO DE CONTROL DE PLAYVAULT","CENTRE DE CONTRÔLE PLAYVAULT","PLAYVAULT-KONTROLLZENTRUM","PLAYVAULT 控制中心"],"Player":["Player","Jugador","Joueur","Spieler","玩家"],"● Personal dashboard":["● Personal dashboard","● Panel personal","● Tableau de bord personnel","● Persönliches Dashboard","● 个人面板"],"Viewed games":["Viewed games","Juegos vistos","Jeux consultés","Angesehene Spiele","浏览过的游戏"],"Favorites":["Favorites","Favoritos","Favoris","Favoriten","收藏"],"Library games":["Library games","Juegos de la biblioteca","Jeux de la bibliothèque","Spiele in der Bibliothek","游戏库"],"Unread notifications":["Unread notifications","Notificaciones sin leer","Notifications non lues","Ungelesene Benachrichtigungen","未读通知"],"CONTINUE EXPLORING":["CONTINUE EXPLORING","SIGUE EXPLORANDO","CONTINUER À EXPLORER","WEITER ENTDECKEN","继续探索"],"Recent games":["Recent games","Juegos recientes","Jeux récents","Zuletzt gespielte Spiele","最近的游戏"],"CURATED FOR YOU":["CURATED FOR YOU","SELECCIONADOS PARA TI","SÉLECTIONNÉS POUR VOUS","FÜR DICH AUSGEWÄHLT","为你精选"],"Smart recommendations":["Smart recommendations","Recomendaciones inteligentes","Recommandations intelligentes","Intelligente Empfehlungen","智能推荐"],"LIBRARY":["LIBRARY","BIBLIOTECA","BIBLIOTHÈQUE","BIBLIOTHEK","游戏库"],"Game library":["Game library","Biblioteca de juegos","Bibliothèque de jeux","Spielebibliothek","游戏库"],"Search and filter games in the PlayVault library":["Search and filter games in the PlayVault library","Busca y filtra juegos en la biblioteca de PlayVault","Recherchez et filtrez les jeux dans la bibliothèque PlayVault","Spiele in der PlayVault-Bibliothek suchen und filtern","在 PlayVault 游戏库中搜索和筛选游戏"],"PLAYVAULT APP":["PLAYVAULT APP","APLICACIÓN PLAYVAULT","APPLICATION PLAYVAULT","PLAYVAULT-APP","PLAYVAULT 应用"],"Download PlayVault":["Download PlayVault","Descargar PlayVault","Télécharger PlayVault","PlayVault herunterladen","下载 PlayVault"],"Choose your platform. Android is available now.":["Choose your platform. Android is available now.","Elige tu plataforma. Android ya está disponible.","Choisissez votre plateforme. Android est disponible.","Wähle deine Plattform. Android ist jetzt verfügbar.","选择你的平台。Android 现已开放。"],"INSTALL":["INSTALL","INSTALAR","INSTALLER","INSTALLIEREN","安装"],"iOS · Coming Soon":["iOS · Coming Soon","iOS · Próximamente","iOS · Bientôt disponible","iOS · Demnächst","iOS · 即将推出"],"Not released yet":["Not released yet","Aún no se ha publicado","Pas encore publié","Noch nicht veröffentlicht","尚未发布"],"Coming Soon":["Coming Soon","Próximamente","Bientôt disponible","Demnächst","即将推出"],"Windows · Coming Soon":["Windows · Coming Soon","Windows · Próximamente","Windows · Bientôt disponible","Windows · Demnächst","Windows · 即将推出"],"The Android download is served directly from PlayVault’s official GitHub release.":["The Android download is served directly from PlayVault’s official GitHub release.","La descarga de Android se ofrece directamente desde la versión oficial de PlayVault en GitHub.","Le téléchargement Android provient directement de la publication officielle de PlayVault sur GitHub.","Der Android-Download stammt direkt aus dem offiziellen PlayVault-Release auf GitHub.","Android 下载直接来自 PlayVault 在 GitHub 上的官方发布。"],"Live catalog status":["Live catalog status","Estado del catálogo en vivo","État du catalogue en direct","Live-Katalogstatus","目录实时状态"],"PLAYER ACCOUNT":["PLAYER ACCOUNT","CUENTA DEL JUGADOR","COMPTE JOUEUR","SPIELERKONTO","玩家账户"],"Manage your PlayVault account, security, and activity at a glance.":["Manage your PlayVault account, security, and activity at a glance.","Administra tu cuenta, seguridad y actividad de PlayVault de un vistazo.","Gérez en un coup d’œil votre compte, votre sécurité et votre activité PlayVault.","Verwalte dein PlayVault-Konto, deine Sicherheit und Aktivitäten auf einen Blick.","一览并管理你的 PlayVault 账户、安全和活动。"],"📱 Allow use of device model and brand":["📱 Allow use of device model and brand","📱 Permitir el uso del modelo y la marca del dispositivo","📱 Autoriser l’utilisation du modèle et de la marque de l’appareil","📱 Modell und Marke des Geräts verwenden","📱 允许使用设备型号和品牌"],"The model, brand, and manufacturer are used only on this device for display compatibility and are not sent to the server":["The model, brand, and manufacturer are used only on this device for display compatibility and are not sent to the server","El modelo, la marca y el fabricante solo se usan en este dispositivo para adaptar la visualización y no se envían al servidor","Le modèle, la marque et le fabricant servent uniquement sur cet appareil à adapter l’affichage et ne sont pas envoyés au serveur","Modell, Marke und Hersteller werden nur auf diesem Gerät zur Anzeigeanpassung verwendet und nicht an den Server gesendet","型号、品牌和制造商仅在本设备上用于显示适配，不会发送到服务器"],"🌐 PlayVault language":["🌐 PlayVault language","🌐 Idioma de PlayVault","🌐 Langue de PlayVault","🌐 PlayVault-Sprache","🌐 PlayVault 语言"],"ACCOUNT OVERVIEW":["ACCOUNT OVERVIEW","RESUMEN DE LA CUENTA","APERÇU DU COMPTE","KONTOÜBERSICHT","账户概览"],"Account information":["Account information","Información de la cuenta","Informations du compte","Kontoinformationen","账户信息"],"PRIVATE":["PRIVATE","PRIVADO","PRIVÉ","PRIVAT","私密"],"Log in / Sign up":["Log in / Sign up","Iniciar sesión / Registrarse","Connexion / Inscription","Anmelden / Registrieren","登录 / 注册"],"Other device":["Other device","Otro dispositivo","Autre appareil","Anderes Gerät","其他设备"],"Touch":["Touch","Táctil","Tactile","Touch","触控"],"Not reported":["Not reported","No informado","Non signalé","Nicht gemeldet","未报告"],"NOTIFICATIONS":["NOTIFICATIONS","NOTIFICACIONES","NOTIFICATIONS","BENACHRICHTIGUNGEN","通知"],"🔔 Notification center":["🔔 Notification center","🔔 Centro de notificaciones","🔔 Centre de notifications","🔔 Benachrichtigungszentrum","🔔 通知中心"],"Mark all as read":["Mark all as read","Marcar todo como leído","Tout marquer comme lu","Alle als gelesen markieren","全部标记为已读"],"PLAYVAULT COMMUNITY":["PLAYVAULT COMMUNITY","COMUNIDAD PLAYVAULT","COMMUNAUTÉ PLAYVAULT","PLAYVAULT-COMMUNITY","PLAYVAULT 社区"],"🌐 Official PlayVault community":["🌐 Official PlayVault community","🌐 Comunidad oficial de PlayVault","🌐 Communauté officielle PlayVault","🌐 Offizielle PlayVault-Community","🌐 PlayVault 官方社区"],"A public discussion space; messages are stored on the server, so do not share private information.":["A public discussion space; messages are stored on the server, so do not share private information.","Un espacio público de debate; los mensajes se guardan en el servidor, así que no compartas información privada.","Un espace de discussion public ; les messages sont stockés sur le serveur, ne partagez donc pas d’informations privées.","Ein öffentlicher Diskussionsbereich; Nachrichten werden auf dem Server gespeichert. Teile daher keine privaten Informationen.","公开讨论区；消息会存储在服务器上，请勿分享私人信息。"],"PLAYVAULT CHANNELS":["PLAYVAULT CHANNELS","CANALES DE PLAYVAULT","CHAÎNES PLAYVAULT","PLAYVAULT-KANÄLE","PLAYVAULT 频道"],"Search":["Search","Buscar","Rechercher","Suchen","搜索"],"Choose a channel.":["Choose a channel.","Elige un canal.","Choisissez une chaîne.","Wähle einen Kanal.","选择一个频道。"],"＋ Create new channel":["＋ Create new channel","＋ Crear un canal","＋ Créer une chaîne","＋ Neuen Kanal erstellen","＋ 创建新频道"],"Channel name":["Channel name","Nombre del canal","Nom de la chaîne","Kanalname","频道名称"],"Description":["Description","Descripción","Description","Beschreibung","描述"],"Category":["Category","Categoría","Catégorie","Kategorie","类别"],"Channel type":["Channel type","Tipo de canal","Type de chaîne","Kanaltyp","频道类型"],"Allow comments":["Allow comments","Permitir comentarios","Autoriser les commentaires","Kommentare erlauben","允许评论"],"Allow reactions":["Allow reactions","Permitir reacciones","Autoriser les réactions","Reaktionen erlauben","允许表情回应"],"Create channel":["Create channel","Crear canal","Créer la chaîne","Kanal erstellen","创建频道"],"PLAYVAULT SOCIAL NETWORK":["PLAYVAULT SOCIAL NETWORK","RED SOCIAL PLAYVAULT","RÉSEAU SOCIAL PLAYVAULT","PLAYVAULT-SOZIALNETZWERK","PLAYVAULT 社交网络"],"Game rooms and groups":["Game rooms and groups","Salas de juego y grupos","Salons de jeu et groupes","Spielräume und Gruppen","游戏房间和群组"],"YOUR MESSAGES":["YOUR MESSAGES","TUS MENSAJES","VOS MESSAGES","DEINE NACHRICHTEN","你的消息"],"Chats":["Chats","Chats","Discussions","Chats","聊天"],"All":["All","Todos","Tous","Alle","全部"],"Unread":["Unread","No leídos","Non lus","Ungelesen","未读"],"More chat tools":["More chat tools","Más herramientas de chat","Plus d’outils de discussion","Weitere Chat-Tools","更多聊天工具"],"Sign in to load your conversations.":["Sign in to load your conversations.","Inicia sesión para cargar tus conversaciones.","Connectez-vous pour charger vos conversations.","Melde dich an, um deine Chats zu laden.","登录以加载你的对话。"],"Find a player":["Find a player","Buscar un jugador","Trouver un joueur","Spieler finden","查找玩家"],"👥 Start a new conversation":["👥 Start a new conversation","👥 Iniciar una conversación","👥 Démarrer une conversation","👥 Neues Gespräch beginnen","👥 开始新对话"],"Sign in to see players.":["Sign in to see players.","Inicia sesión para ver jugadores.","Connectez-vous pour voir les joueurs.","Melde dich an, um Spieler zu sehen.","登录以查看玩家。"],"PLAYVAULT PLUS":["PLAYVAULT PLUS","PLAYVAULT PLUS","PLAYVAULT PLUS","PLAYVAULT PLUS","PLAYVAULT PLUS"],"Level up your game":["Level up your game","Lleva tu juego al siguiente nivel","Passez au niveau supérieur","Bring dein Spielerlebnis auf ein neues Level","提升你的游戏体验"],"Level up":["Level up","Subir de nivel","Passer au niveau supérieur","Aufsteigen","升级"],"More features and a unified PlayVault experience.":["More features and a unified PlayVault experience.","Más funciones y una experiencia unificada de PlayVault.","Plus de fonctionnalités et une expérience PlayVault unifiée.","Mehr Funktionen und ein einheitliches PlayVault-Erlebnis.","更多功能，统一的 PlayVault 体验。"],"Account status: sign in to check.":["Account status: sign in to check.","Estado de la cuenta: inicia sesión para comprobarlo.","État du compte : connectez-vous pour vérifier.","Kontostatus: Melde dich zur Prüfung an.","账户状态：登录后查看。"],"✦ MEMBER EXPERIENCE":["✦ MEMBER EXPERIENCE","✦ EXPERIENCIA DE MIEMBROS","✦ EXPÉRIENCE MEMBRE","✦ MITGLIEDSERLEBNIS","✦ 会员体验"],"CHOOSE YOUR PLAN":["CHOOSE YOUR PLAN","ELIGE TU PLAN","CHOISISSEZ VOTRE OFFRE","WÄHLE DEINEN TARIF","选择你的方案"],"Beta prices are indicative; the final amount is determined by the server.":["Beta prices are indicative; the final amount is determined by the server.","Los precios beta son orientativos; el servidor determina el importe final.","Les prix bêta sont indicatifs ; le serveur détermine le montant final.","Beta-Preise sind Richtwerte; der Server legt den endgültigen Betrag fest.","测试版价格仅供参考；最终金额由服务器确定。"],"One month":["One month","Un mes","Un mois","Ein Monat","一个月"],"Three months":["Three months","Tres meses","Trois mois","Drei Monate","三个月"],"Six months":["Six months","Seis meses","Six mois","Sechs Monate","六个月"],"One year":["One year","Un año","Un an","Ein Jahr","一年"],"✦ Plus features":["✦ Plus features","✦ Funciones Plus","✦ Fonctionnalités Plus","✦ Plus-Funktionen","✦ Plus 功能"],"About PlayVault":["About PlayVault","Acerca de PlayVault","À propos de PlayVault","Über PlayVault","关于 PlayVault"],"🔐 Account security":["🔐 Account security","🔐 Seguridad de la cuenta","🔐 Sécurité du compte","🔐 Kontosicherheit","🔐 账户安全"],"Login and registration are handled through Supabase Auth only.":["Login and registration are handled through Supabase Auth only.","El inicio de sesión y el registro se gestionan únicamente mediante Supabase Auth.","La connexion et l’inscription passent uniquement par Supabase Auth.","Anmeldung und Registrierung erfolgen ausschließlich über Supabase Auth.","登录和注册仅通过 Supabase Auth 处理。"],"Passwords are not stored in localStorage.":["Passwords are not stored in localStorage.","Las contraseñas no se guardan en localStorage.","Les mots de passe ne sont pas stockés dans localStorage.","Passwörter werden nicht in localStorage gespeichert.","密码不会存储在 localStorage 中。"],"Display information and local settings are separate from login credentials.":["Display information and local settings are separate from login credentials.","La información de visualización y los ajustes locales están separados de las credenciales de acceso.","Les informations d’affichage et les paramètres locaux sont distincts des identifiants de connexion.","Anzeigedaten und lokale Einstellungen sind von den Anmeldedaten getrennt.","显示信息和本地设置与登录凭据分开保存。"],"Admin privileges must be verified by the database.":["Admin privileges must be verified by the database.","Los permisos de administrador deben ser verificados por la base de datos.","Les privilèges d’administration doivent être vérifiés par la base de données.","Administratorrechte müssen von der Datenbank bestätigt werden.","管理员权限必须由数据库验证。"],"Data backup":["Data backup","Copia de seguridad","Sauvegarde des données","Datensicherung","数据备份"],"Download backup":["Download backup","Descargar copia de seguridad","Télécharger la sauvegarde","Sicherung herunterladen","下载备份"],"Restore backup":["Restore backup","Restaurar copia de seguridad","Restaurer la sauvegarde","Sicherung wiederherstellen","恢复备份"],"🎮 About PlayVault":["🎮 About PlayVault","🎮 Acerca de PlayVault","🎮 À propos de PlayVault","🎮 Über PlayVault","🎮 关于 PlayVault"],"Show more":["Show more","Mostrar más","Afficher plus","Mehr anzeigen","显示更多"],"✉️ PlayVault contact channels":["✉️ PlayVault contact channels","✉️ Canales de contacto de PlayVault","✉️ Moyens de contact PlayVault","✉️ PlayVault-Kontaktkanäle","✉️ PlayVault 联系渠道"],"Official Telegram channel":["Official Telegram channel","Canal oficial de Telegram","Chaîne Telegram officielle","Offizieller Telegram-Kanal","Telegram 官方频道"]});

Object.assign(rows,{"پیام خصوصی ربات (اعضای فعال)":["Bot direct messages (active members)","Mensajes directos del bot (miembros activos)","Messages privés du bot (membres actifs)","Bot-Direktnachrichten (aktive Mitglieder)","机器人私信（活跃成员）"],"امکان نصب نسخه وب (PWA) به پشتیبانی مرورگر و سیستم‌عامل بستگی دارد.":["Installing the web app (PWA) depends on browser and operating system support.","La instalación de la aplicación web (PWA) depende del navegador y del sistema operativo.","L’installation de l’application web (PWA) dépend du navigateur et du système d’exploitation.","Die Installation der Web-App (PWA) hängt von Browser und Betriebssystem ab.","网页应用（PWA）的安装取决于浏览器和操作系统支持。"]});
Object.assign(rows,{"برای دیدن آمار شخصی و ذخیره فعالیت‌ها وارد حساب شو.":["Sign in to view your personal stats and save activity.","Inicia sesión para ver tus estadísticas y guardar tu actividad.","Connectez-vous pour consulter vos statistiques et enregistrer votre activité.","Melde dich an, um deine persönlichen Statistiken zu sehen und Aktivitäten zu speichern.","登录以查看个人统计并保存活动。"],"کتابخانه ↗":["Library ↗","Biblioteca ↗","Bibliothèque ↗","Bibliothek ↗","游戏库 ↗"],"پیشنهاد برای شروع":["Suggested starting point","Sugerencia para empezar","Suggestion pour commencer","Vorschlag für den Einstieg","入门推荐"],"با مرور بازی‌ها و ذخیره علاقه‌مندی‌ها، فعالیت‌هایت اینجا نمایش داده می‌شود.":["Browse games and save favorites to see your activity here.","Explora juegos y guarda favoritos para ver tu actividad aquí.","Parcourez les jeux et ajoutez des favoris pour voir votre activité ici.","Durchsuche Spiele und speichere Favoriten, damit deine Aktivitäten hier angezeigt werden.","浏览游戏并收藏内容，你的活动就会显示在这里。"],"مشاهده امکانات اشتراک":["View subscription features","Ver funciones de suscripción","Voir les avantages de l’abonnement","Abo-Funktionen ansehen","查看订阅功能"],"دانلودها":["Downloads","Descargas","Téléchargements","Downloads","下载"],"وضعیت حساب":["Account status","Estado de la cuenta","État du compte","Kontostatus","账户状态"],"ورود":["Sign in","Iniciar sesión","Se connecter","Anmelden","登录"],"از ماجراجویی و نقش‌آفرینی تا مسابقه، استراتژی و بازی‌های همکاری. جست‌وجو کن، فیلتر کن و پیش‌نمایش بگیر.":["From adventure and RPGs to racing, strategy, and co-op games. Search, filter, and preview.","Desde aventuras y RPG hasta carreras, estrategia y juegos cooperativos. Busca, filtra y previsualiza.","De l’aventure et des RPG aux courses, à la stratégie et aux jeux coopératifs. Recherchez, filtrez et prévisualisez.","Von Abenteuer und RPGs bis zu Renn-, Strategie- und Koop-Spielen. Suche, filtere und erhalte eine Vorschau.","从冒险和角色扮演到竞速、策略与合作游戏。搜索、筛选并预览。"],"🎮 ۳۰۰ عنوان در کاتالوگ":["🎮 300 titles in the catalog","🎮 300 títulos en el catálogo","🎮 300 titres dans le catalogue","🎮 300 Titel im Katalog","🎮 目录中有 300 款游戏"],"شمارش کل کتابخانه + وضعیت همگام‌سازی سرور":["Total library count + server sync status","Total de la biblioteca + estado de sincronización del servidor","Nombre total de jeux + état de synchronisation du serveur","Gesamtzahl der Spiele + Server-Synchronisierungsstatus","游戏库总数 + 服务器同步状态"],"بازی در کتابخانه یکپارچه":["Game in the unified library","Juego en la biblioteca unificada","Jeu dans la bibliothèque unifiée","Spiel in der einheitlichen Bibliothek","统一游戏库中的游戏"],"رکوردهای سروریِ ادغام‌شده":["Merged server records","Registros del servidor integrados","Enregistrements serveur fusionnés","Zusammengeführte Servereinträge","已合并的服务器记录"],"در انتظار اسکن":["Awaiting scan","Pendiente de escaneo","En attente d’analyse","Wartet auf Scan","等待扫描"],"برای بررسی وضعیت آنلاین، دکمه اسکن را بزن.":["Press Scan to check online status.","Pulsa Escanear para comprobar el estado en línea.","Appuyez sur Analyser pour vérifier l’état en ligne.","Klicke auf „Scannen“, um den Online-Status zu prüfen.","点击“扫描”以检查在线状态。"],"❤️ علاقه‌مندی‌ها":["❤️ Favorites","❤️ Favoritos","❤️ Favoris","❤️ Favoriten","❤️ 收藏"],"🔥 محبوب‌ها":["🔥 Popular","🔥 Populares","🔥 Populaires","🔥 Beliebt","🔥 热门"],"▦ شبکه":["▦ Grid","▦ Cuadrícula","▦ Grille","▦ Raster","▦ 网格"],"▣ کارت بزرگ":["▣ Large cards","▣ Tarjetas grandes","▣ Grandes cartes","▣ Große Karten","▣ 大卡片"],"☰ فهرست":["☰ List","☰ Lista","☰ Liste","☰ Liste","☰ 列表"],"مرتب‌سازی سریع":["Quick sort","Orden rápido","Tri rapide","Schnellsortierung","快速排序"],"صفحه کامل بازی":["Full game page","Página completa del juego","Page complète du jeu","Vollständige Spielseite","游戏完整页面"],"♡ علاقه":["♡ Favorite","♡ Favorito","♡ Favori","♡ Favorit","♡ 收藏"],"✧ تازه":["✧ New","✧ Nuevo","✧ Nouveau","✧ Neu","✧ 最新"],"🔥 محبوب":["🔥 Popular","🔥 Popular","🔥 Populaire","🔥 Beliebt","🔥 热门"],"💰 رایگان":["💰 Free","💰 Gratis","💰 Gratuit","💰 Kostenlos","💰 免费"],"پنل شخصی":["Personal dashboard","Panel personal","Tableau de bord personnel","Persönliches Dashboard","个人面板"],"داشبورد بازیکن":["Player dashboard","Panel del jugador","Tableau de bord du joueur","Spieler-Dashboard","玩家面板"],"برای دیدن کتابخانه شخصی، سفارش‌ها و تنظیمات وارد حساب شو.":["Sign in to view your personal library, orders, and settings.","Inicia sesión para ver tu biblioteca personal, pedidos y ajustes.","Connectez-vous pour voir votre bibliothèque, vos commandes et vos paramètres.","Melde dich an, um deine persönliche Bibliothek, Bestellungen und Einstellungen zu sehen.","登录以查看个人游戏库、订单和设置。"],"📱 اطلاعات عملکرد دستگاه (خصوصی)":["📱 Device performance info (private)","📱 Información de rendimiento del dispositivo (privada)","📱 Informations sur les performances de l’appareil (privées)","📱 Geräte-Leistungsdaten (privat)","📱 设备性能信息（私密）"],"این خلاصه فقط در همین پروفایل مرورگر نمایش داده می‌شود و به پروفایل عمومی اضافه نمی‌شود.":["This summary is shown only in this browser profile and is not added to your public profile.","Este resumen solo se muestra en este perfil del navegador y no se añade a tu perfil público.","Ce résumé apparaît uniquement dans ce profil de navigateur et n’est pas ajouté à votre profil public.","Diese Zusammenfassung wird nur in diesem Browserprofil angezeigt und nicht deinem öffentlichen Profil hinzugefügt.","此摘要仅在当前浏览器个人资料中显示，不会添加到公开资料。"],"برند تخمینی":["Estimated brand","Marca estimada","Marque estimée","Geschätzte Marke","估计品牌"],"گزارش دستگاه":["Device report","Informe del dispositivo","Rapport de l’appareil","Gerätebericht","设备报告"],"هسته پردازنده":["CPU cores","Núcleos de CPU","Cœurs du processeur","CPU-Kerne","CPU 核心数"],"حافظه گزارش‌شده":["Reported memory","Memoria informada","Mémoire signalée","Gemeldeter Arbeitsspeicher","报告的内存"],"اندازه صفحه / DPR":["Screen size / DPR","Tamaño de pantalla / DPR","Taille de l’écran / DPR","Bildschirmgröße / DPR","屏幕尺寸 / DPR"],"لمسی":["Touch-enabled","Táctil","Tactile","Touchfähig","触控"],"گزارش نشده":["Not reported","No informado","Non signalé","Nicht gemeldet","未报告"],"سطح عملکرد فعلی: متعادل":["Current performance level: Balanced","Nivel de rendimiento actual: equilibrado","Niveau de performance actuel : équilibré","Aktuelle Leistungsstufe: Ausgewogen","当前性能等级：均衡"],"✨ داشبورد شخصی":["✨ Personal dashboard","✨ Panel personal","✨ Tableau de bord personnel","✨ Persönliches Dashboard","✨ 个人面板"],"علاقه‌مندی‌ها":["Favorites","Favoritos","Favoris","Favoriten","收藏"],"بخش‌های ثبت‌شده در پروفایل":["Sections saved in profile","Secciones guardadas en el perfil","Sections enregistrées dans le profil","Im Profil gespeicherte Bereiche","个人资料中保存的版块"],"حساب و تنظیمات":["Account and settings","Cuenta y ajustes","Compte et paramètres","Konto und Einstellungen","账户与设置"],"🧭 خط زمانی فعالیت":["🧭 Activity timeline","🧭 Cronología de actividad","🧭 Chronologie de l’activité","🧭 Aktivitätsverlauf","🧭 活动时间线"],"پروفایل و تنظیمات شخصی":["Profile and personal settings","Perfil y ajustes personales","Profil et paramètres personnels","Profil und persönliche Einstellungen","个人资料与设置"],"کتابخانه و علاقه‌مندی‌ها":["Library and favorites","Biblioteca y favoritos","Bibliothèque et favoris","Bibliothek und Favoriten","游戏库与收藏"],"دسترسی سریع":["Quick access","Acceso rápido","Accès rapide","Schnellzugriff","快速访问"],"علاقه‌مندی‌های من":["My favorites","Mis favoritos","Mes favoris","Meine Favoriten","我的收藏"],"بازی‌ها و موارد ذخیره‌شده":["Saved games and items","Juegos y elementos guardados","Jeux et éléments enregistrés","Gespeicherte Spiele und Elemente","已保存的游戏和项目"],"دانلودهای من":["My downloads","Mis descargas","Mes téléchargements","Meine Downloads","我的下载"],"مدیریت دریافت‌ها":["Manage downloads","Gestionar descargas","Gérer les téléchargements","Downloads verwalten","管理下载"],"مأموریت‌ها و دستاوردها":["Missions and achievements","Misiones y logros","Missions et succès","Missionen und Erfolge","任务与成就"],"پیشرفت و حضور روزانه":["Progress and daily activity","Progreso y actividad diaria","Progression et activité quotidienne","Fortschritt und tägliche Aktivität","进度与每日活动"],"تأیید دومرحله‌ای":["Two-factor authentication","Autenticación de dos factores","Authentification à deux facteurs","Zwei-Faktor-Authentifizierung","双重身份验证"],"برای محافظت بیشتر از حساب، برنامهٔ احراز هویت را فعال کن. وضعیت و مراحل راه‌اندازی فقط برای حساب خودت نمایش داده می‌شود.":["For extra account protection, enable an authenticator app. Setup status and steps are shown only for your account.","Para proteger mejor tu cuenta, activa una aplicación de autenticación. El estado y los pasos de configuración solo se muestran para tu cuenta.","Pour mieux protéger votre compte, activez une application d’authentification. L’état et les étapes de configuration ne sont visibles que pour votre compte.","Aktiviere zum besseren Schutz deines Kontos eine Authenticator-App. Status und Einrichtungsschritte werden nur für dein Konto angezeigt.","为加强账户保护，请启用身份验证器应用。设置状态和步骤仅对你的账户显示。"],"وضعیت تأیید دومرحله‌ای بررسی نشده است.":["Two-factor authentication status has not been checked.","No se ha comprobado el estado de la autenticación de dos factores.","L’état de l’authentification à deux facteurs n’a pas été vérifié.","Der Status der Zwei-Faktor-Authentifizierung wurde noch nicht geprüft.","尚未检查双重身份验证状态。"],"راه‌اندازی تأیید دومرحله‌ای":["Set up two-factor authentication","Configurar la autenticación de dos factores","Configurer l’authentification à deux facteurs","Zwei-Faktor-Authentifizierung einrichten","设置双重身份验证"],"بررسی عامل نیمه‌کاره و ساخت QR جدید":["Check incomplete factor and create a new QR code","Comprobar el factor incompleto y crear un nuevo código QR","Vérifier le facteur incomplet et créer un nouveau code QR","Unvollständigen Faktor prüfen und neuen QR-Code erstellen","检查未完成的验证因素并生成新的二维码"],"اعلان‌های محلی و پیام‌های سیستم در این نسخه":["Local notifications and system messages in this version","Notificaciones locales y mensajes del sistema en esta versión","Notifications locales et messages système dans cette version","Lokale Benachrichtigungen und Systemmeldungen in dieser Version","此版本中的本地通知和系统消息"],"پاک‌کردن اعلان‌ها":["Clear notifications","Borrar notificaciones","Effacer les notifications","Benachrichtigungen löschen","清除通知"],"کانال‌های بازیکنان":["Player channels","Canales de jugadores","Chaînes des joueurs","Spielerkanäle","玩家频道"],"↻ تازه‌سازی":["↻ Refresh","↻ Actualizar","↻ Actualiser","↻ Aktualisieren","↻ 刷新"],"برای استفاده وارد حساب شو و اجرای migration کانال‌ها را بررسی کن.":["Sign in to continue and verify that the channel migration has been run.","Inicia sesión y comprueba que se haya ejecutado la migración de canales.","Connectez-vous et vérifiez que la migration des chaînes a été exécutée.","Melde dich an und prüfe, ob die Kanal-Migration ausgeführt wurde.","登录后检查频道迁移是否已运行。"],"در حال بارگذاری اتاق‌ها…":["Loading rooms…","Cargando salas…","Chargement des salons…","Räume werden geladen…","正在加载房间…"],"💬 گروه‌های کاربران":["💬 User groups","💬 Grupos de usuarios","💬 Groupes d’utilisateurs","💬 Benutzergruppen","💬 用户群组"],"گروه‌های گفت‌وگو مستقل از کانال‌های رسمی هستند؛ هر کاربر می‌تواند گروه خودش را بسازد و مدیریت کند.":["Discussion groups are separate from official channels. Any user can create and manage their own group.","Los grupos de conversación son independientes de los canales oficiales. Cualquier usuario puede crear y administrar su propio grupo.","Les groupes de discussion sont indépendants des chaînes officielles. Chaque utilisateur peut créer et gérer son propre groupe.","Diskussionsgruppen sind unabhängig von offiziellen Kanälen. Jeder Nutzer kann eine eigene Gruppe erstellen und verwalten.","讨论群组独立于官方频道。任何用户都可以创建并管理自己的群组。"],"در حال بارگذاری گروه‌ها…":["Loading groups…","Cargando grupos…","Chargement des groupes…","Gruppen werden geladen…","正在加载群组…"],"📌 سنجاق‌شده":["📌 Pinned","📌 Fijados","📌 Épinglés","📌 Angepinnt","📌 已置顶"]});
Object.assign(rows,{"مدیریت امن":["Secure management","Gestión segura","Gestion sécurisée","Sichere Verwaltung","安全管理"],"🛡️ کنترل حالت امن":["🛡️ Safe mode control","🛡️ Control del modo seguro","🛡️ Contrôle du mode sécurisé","🛡️ Sicherheitsmodus-Steuerung","🛡️ 安全模式控制"],"بارگذاری آمار ورود":["Load sign-in statistics","Cargar estadísticas de acceso","Charger les statistiques de connexion","Anmeldestatistiken laden","加载登录统计"],"برای مشاهده، پنل مدیر باید تأیید شده باشد.":["The admin panel must be verified to view this.","El panel de administración debe estar verificado para verlo.","Le panneau d’administration doit être vérifié pour afficher ces données.","Das Admin-Panel muss zur Anzeige verifiziert sein.","查看此内容前必须验证管理面板。"],"🚩 گزارش‌ها":["🚩 Reports","🚩 Informes","🚩 Rapports","🚩 Berichte","🚩 举报"],"بارگذاری گزارش‌ها":["Load reports","Cargar informes","Charger les rapports","Berichte laden","加载报告"],"💡 بازخوردهای کاربران":["💡 User feedback","💡 Comentarios de usuarios","💡 Retours des utilisateurs","💡 Nutzerfeedback","💡 用户反馈"],"مشکلات و پیشنهادهای ۷ روز اخیر در سایت نمایش داده می‌شوند؛ موارد قدیمی‌تر فقط از پنل پنهان می‌شوند و در پایگاه داده سرور باقی می‌مانند.":["Issues and suggestions from the last 7 days appear on the site. Older items are hidden from this panel only and remain in the server database.","Los problemas y sugerencias de los últimos 7 días aparecen en el sitio. Los elementos anteriores solo se ocultan de este panel y permanecen en la base de datos del servidor.","Les problèmes et suggestions des 7 derniers jours s’affichent sur le site. Les éléments plus anciens sont masqués uniquement dans ce panneau et restent dans la base de données du serveur.","Probleme und Vorschläge der letzten 7 Tage werden auf der Website angezeigt. Ältere Einträge werden nur in diesem Panel ausgeblendet und bleiben in der Serverdatenbank erhalten.","网站显示最近 7 天的问题和建议。较早的内容仅在此面板中隐藏，仍保留在服务器数据库中。"],"بارگذاری بازخوردها":["Load feedback","Cargar comentarios","Charger les retours","Feedback laden","加载反馈"],"برای مشاهده، پنل مدیر را باز کن.":["Open the admin panel to view this.","Abre el panel de administración para verlo.","Ouvrez le panneau d’administration pour afficher ces données.","Öffne zum Anzeigen das Admin-Panel.","打开管理面板以查看。"],"🗄️ بایگانی بازخوردها":["🗄️ Feedback archive","🗄️ Archivo de comentarios","🗄️ Archives des retours","🗄️ Feedback-Archiv","🗄️ 反馈存档"],"جست‌وجو در بایگانی":["Search archive","Buscar en el archivo","Rechercher dans les archives","Archiv durchsuchen","搜索存档"],"برای مشاهده، جست‌وجو یا بارگذاری بایگانی را بزن.":["Search or load the archive to view its contents.","Busca o carga el archivo para ver su contenido.","Recherchez ou chargez les archives pour afficher leur contenu.","Durchsuche oder lade das Archiv, um Inhalte anzuzeigen.","搜索或加载存档以查看内容。"],"👥 مدیریت کاربران":["👥 User management","👥 Gestión de usuarios","👥 Gestion des utilisateurs","👥 Benutzerverwaltung","👥 用户管理"],"بارگذاری فهرست حساب‌ها":["Load account list","Cargar lista de cuentas","Charger la liste des comptes","Kontoliste laden","加载账户列表"],"فهرست پس از بارگذاری نمایش داده می‌شود.":["The list will appear after loading.","La lista aparecerá después de cargarla.","La liste s’affichera après le chargement.","Die Liste wird nach dem Laden angezeigt.","加载后将显示列表。"],"🧾 ثبت رویداد مدیریتی":["🧾 Admin event log","🧾 Registro de eventos de administración","🧾 Journal des événements administrateur","🧾 Admin-Ereignisprotokoll","🧾 管理员事件日志"],"ثبت گزارش تغییرات مدیریتی باید از تابع امن سرور انجام شود.":["Administrative change logs must be recorded by a secure server function.","Los cambios administrativos deben registrarse mediante una función segura del servidor.","Les modifications administratives doivent être consignées par une fonction serveur sécurisée.","Administrative Änderungen müssen durch eine sichere Serverfunktion protokolliert werden.","管理员变更必须由安全的服务器函数记录。"],"🔐 ورود امن مدیر":["🔐 Secure admin sign-in","🔐 Acceso seguro de administrador","🔐 Connexion administrateur sécurisée","🔐 Sichere Admin-Anmeldung","🔐 管理员安全登录"],"ورود امن به پنل":["Secure sign-in to the panel","Acceso seguro al panel","Connexion sécurisée au panneau","Sichere Anmeldung am Panel","安全登录管理面板"],"خبر، جشنواره، مسابقه یا اطلاعیه را یک‌بار بنویس و مقصدهای انتشار را انتخاب کن. ارسال فقط پس از تأیید مدیر انجام می‌شود.":["Write a news item, event, competition, or announcement once and choose where to publish it. It is sent only after admin approval.","Redacta una noticia, evento, concurso o aviso una sola vez y elige dónde publicarlo. Solo se envía tras la aprobación de un administrador.","Rédigez une actualité, un événement, un concours ou une annonce une seule fois et choisissez les destinations. L’envoi a lieu uniquement après validation d’un administrateur.","Verfasse Neuigkeiten, Veranstaltungen, Wettbewerbe oder Ankündigungen einmal und wähle die Veröffentlichungsziele. Der Versand erfolgt erst nach Admin-Freigabe.","只需编写一次新闻、活动、比赛或公告并选择发布目标。管理员批准后才会发送。"],"عنوان اطلاعیه":["Announcement title","Título del aviso","Titre de l’annonce","Ankündigungstitel","公告标题"],"نوع اطلاعیه":["Announcement type","Tipo de aviso","Type d’annonce","Ankündigungstyp","公告类型"],"متن پیام":["Message text","Texto del mensaje","Texte du message","Nachrichtentext","消息内容"],"اعلان داخل سایت":["In-site notification","Notificación en el sitio","Notification sur le site","Website-Benachrichtigung","站内通知"],"🚀 ارسال اطلاعیه به مقصدهای انتخاب‌شده":["🚀 Send announcement to selected destinations","🚀 Enviar aviso a los destinos seleccionados","🚀 Envoyer l’annonce aux destinations choisies","🚀 An ausgewählte Ziele senden","🚀 向所选目标发送公告"],"هنوز اطلاعیه‌ای از این فرم ارسال نشده است.":["No announcement has been sent from this form yet.","Todavía no se ha enviado ningún aviso desde este formulario.","Aucune annonce n’a encore été envoyée depuis ce formulaire.","Über dieses Formular wurde noch keine Ankündigung gesendet.","尚未通过此表单发送公告。"],"تصمیم‌های مدیر در سمت سرور ثبت می‌شوند. امتیاز بات تخمینی است و به‌تنهایی مدرک تخلف محسوب نمی‌شود.":["Admin decisions are recorded on the server. Bot scores are estimates and are not proof of a violation on their own.","Las decisiones de administración se registran en el servidor. Las puntuaciones del bot son estimaciones y no prueban por sí solas una infracción.","Les décisions administrateur sont enregistrées sur le serveur. Les scores du bot sont des estimations et ne constituent pas, à eux seuls, une preuve d’infraction.","Admin-Entscheidungen werden auf dem Server protokolliert. Bot-Bewertungen sind Schätzungen und allein kein Nachweis eines Verstoßes.","管理员决策记录在服务器上。机器人评分仅为估算，不能单独作为违规证据。"],"📨 گزارش‌های مدیر":["📨 Admin reports","📨 Informes de administración","📨 Rapports administrateur","📨 Admin-Berichte","📨 管理员报告"],"👥 حساب‌ها":["👥 Accounts","👥 Cuentas","👥 Comptes","👥 Konten","👥 账户"],"◐ ظاهر ثابت سیاه‌وسفید":["◐ Consistent black-and-white look","◐ Apariencia uniforme en blanco y negro","◐ Apparence cohérente en noir et blanc","◐ Einheitliches Schwarz-Weiß-Design","◐ 统一黑白外观"],"📊 آمار پیشرفته":["📊 Advanced statistics","📊 Estadísticas avanzadas","📊 Statistiques avancées","📊 Erweiterte Statistiken","📊 高级统计"],"🪄 شخصی‌سازی بیشتر":["🪄 More customization","🪄 Más personalización","🪄 Plus de personnalisation","🪄 Mehr Anpassungsmöglichkeiten","🪄 更多个性化设置"],"پلن اشتراک":["Subscription plan","Plan de suscripción","Offre d’abonnement","Abonnementtarif","订阅方案"],"تومان":["Toman","Toman","Toman","Toman","土曼"],"انتخاب پلن":["Choose plan","Elegir plan","Choisir une offre","Tarif auswählen","选择方案"],"پیشنهاد ویژه":["Special offer","Oferta especial","Offre spéciale","Sonderangebot","特别优惠"],"متعادل‌ترین انتخاب":["Most balanced choice","La opción más equilibrada","Le choix le plus équilibré","Die ausgewogenste Wahl","最均衡的选择"],"ارزش بیشتر در بلندمدت":["Better long-term value","Mejor valor a largo plazo","Meilleur rapport à long terme","Besserer langfristiger Wert","长期更划算"],"تجربه کامل سالانه":["Full-year experience","Experiencia anual completa","Expérience annuelle complète","Volles Jahreserlebnis","完整年度体验"],"◐ طراحی یکپارچه":["◐ Unified design","◐ Diseño unificado","◐ Design unifié","◐ Einheitliches Design","◐ 统一设计"],"ظاهر ثابت مشکی عمیق و سفید خالص در تمام بخش‌ها":["Consistent deep-black and pure-white design throughout.","Diseño uniforme en negro intenso y blanco puro en todas las secciones.","Un design uniforme en noir profond et blanc pur dans toutes les sections.","Durchgehend einheitliches Tiefschwarz und Reinweiß.","所有版块统一采用深黑与纯白设计。"],"نشان ویژه در پروفایل کاربری":["Special badge on your user profile","Insignia especial en tu perfil","Badge spécial sur votre profil","Besonderes Abzeichen im Benutzerprofil","个人资料中的专属徽章"],"📈 آمار پیشرفته":["📈 Advanced stats","📈 Estadísticas avanzadas","📈 Statistiques avancées","📈 Erweiterte Statistiken","📈 高级统计"],"نمایش جزئیات بیشتر از فعالیت‌ها":["See more activity details","Ver más detalles de actividad","Voir plus de détails sur l’activité","Mehr Aktivitätsdetails anzeigen","查看更多活动详情"],"🪄 تجربه یکپارچه":["🪄 Unified experience","🪄 Experiencia unificada","🪄 Expérience unifiée","🪄 Einheitliches Erlebnis","🪄 统一体验"],"نمایش هماهنگ در تمام بخش‌های سایت":["Consistent display across all site sections","Visualización uniforme en todas las secciones del sitio","Affichage cohérent dans toutes les sections du site","Einheitliche Darstellung in allen Website-Bereichen","网站所有版块保持一致的显示效果"],"این موارد در بتا معرفی شده‌اند؛ قفل‌گذاری واقعی امکانات تا تکمیل پیاده‌سازی هر قابلیت فعال نمی‌شود.":["These features are introduced in beta; feature restrictions will not be enabled until each feature is fully implemented.","Estas funciones se presentan en beta; las restricciones reales no se activarán hasta que cada función esté implementada por completo.","Ces fonctions sont présentées en bêta ; les restrictions réelles ne seront activées qu’une fois chaque fonction entièrement implémentée.","Diese Funktionen werden in der Beta vorgestellt; echte Funktionssperren werden erst nach vollständiger Implementierung aktiviert.","这些功能目前处于测试阶段；每项功能完全实现前，不会启用实际功能限制。"],"💳 روش پرداخت بتا":["💳 Beta payment method","💳 Método de pago beta","💳 Mode de paiement bêta","💳 Beta-Zahlungsmethode","💳 测试版付款方式"],"اطلاعات مقصد پرداخت فقط پس از ایجاد سفارش و در بازه پرداخت نمایش داده می‌شود.":["Payment destination details appear only after an order is created and during the payment window.","Los datos de destino del pago solo aparecen después de crear un pedido y durante el plazo de pago.","Les coordonnées de paiement ne s’affichent qu’après la création d’une commande et pendant la période de paiement.","Zahlungsdaten werden erst nach Erstellung einer Bestellung und während des Zahlungszeitraums angezeigt.","付款目标信息仅在创建订单后、付款时段内显示。"],"📦 سفارش‌های من":["📦 My orders","📦 Mis pedidos","📦 Mes commandes","📦 Meine Bestellungen","📦 我的订单"],"وضعیت پرداخت و اشتراک‌های ثبت‌شده":["Payment status and registered subscriptions","Estado de pago y suscripciones registradas","État des paiements et abonnements enregistrés","Zahlungsstatus und registrierte Abonnements","付款状态和已登记的订阅"],"نسخه بتا: پرداخت خودکار بانکی فعال نیست. سیستم رسید را ثبت می‌کند اما فعال‌سازی Plus فقط پس از تأیید مدیر در دیتابیس انجام می‌شود. تشخیص هوش مصنوعی از روی عکس، تأیید بانکی محسوب نمی‌شود.":["Beta version: automatic bank payments are not enabled. Receipts are recorded, but Plus is activated only after an administrator verifies the payment in the database. AI image analysis is not bank confirmation.","Versión beta: los pagos bancarios automáticos no están habilitados. Se registran los comprobantes, pero Plus solo se activa cuando un administrador verifica el pago en la base de datos. El análisis de imágenes con IA no confirma un pago bancario.","Version bêta : les paiements bancaires automatiques ne sont pas activés. Les reçus sont enregistrés, mais Plus n’est activé qu’après vérification du paiement par un administrateur dans la base de données. L’analyse d’image par IA ne vaut pas confirmation bancaire.","Betaversion: automatische Bankzahlungen sind nicht aktiviert. Belege werden erfasst, aber Plus wird erst nach Prüfung der Zahlung durch einen Administrator in der Datenbank freigeschaltet. Eine KI-Bildanalyse ist keine Bankbestätigung.","测试版：尚未启用自动银行付款。系统会记录凭证，但只有管理员在数据库中核验付款后才会启用 Plus。AI 图片分析不等同于银行确认。"],"برای جلوگیری از گم‌شدن اطلاعات در مرورگرهای موبایل، هر از گاهی از حساب، علاقه‌مندی‌ها و نظرها فایل پشتیبان بگیر و آن را در جای امن نگه دار.":["To avoid losing data in mobile browsers, occasionally back up your account, favorites, and comments, and keep the file somewhere safe.","Para evitar perder datos en navegadores móviles, haz copias de seguridad de tu cuenta, favoritos y comentarios de vez en cuando y guarda el archivo en un lugar seguro.","Pour éviter de perdre des données dans les navigateurs mobiles, sauvegardez régulièrement votre compte, vos favoris et vos commentaires, puis conservez le fichier en lieu sûr.","Um Datenverluste in mobilen Browsern zu vermeiden, sichere gelegentlich dein Konto, deine Favoriten und Kommentare und bewahre die Datei sicher auf.","为避免移动浏览器中的数据丢失，请定期备份账户、收藏和评论，并将文件妥善保存。"],"☁️ سرور، حریم خصوصی و دانلود":["☁️ Server, privacy, and downloads","☁️ Servidor, privacidad y descargas","☁️ Serveur, confidentialité et téléchargements","☁️ Server, Datenschutz und Downloads","☁️ 服务器、隐私与下载"],"در حالت آفلاین، نسخه ذخیره‌شده سایت و پوسته آن باز می‌شود؛ اما ورود، پرداخت، همگام‌سازی، دانلود و سایر عملیات اینترنتی تا زمان اتصال دوباره کار نمی‌کنند. اطلاعاتی که هنوز به سرور منتقل نشده‌اند ممکن است همچنان وابسته به همین مرورگر باشند.":["In offline mode, the saved site shell opens, but sign-in, payments, syncing, downloads, and other online actions remain unavailable until the connection returns. Data not yet synced to the server may still depend on this browser.","En modo sin conexión se abre la versión guardada del sitio, pero el acceso, los pagos, la sincronización, las descargas y otras operaciones en línea no funcionan hasta recuperar la conexión. Los datos que aún no se hayan enviado al servidor pueden seguir dependiendo de este navegador.","En mode hors ligne, la version enregistrée du site s’ouvre, mais la connexion, les paiements, la synchronisation, les téléchargements et les autres opérations en ligne restent indisponibles jusqu’au retour de la connexion. Les données non encore synchronisées peuvent dépendre de ce navigateur.","Im Offline-Modus wird die gespeicherte Website-Oberfläche geöffnet. Anmeldung, Zahlungen, Synchronisierung, Downloads und andere Online-Funktionen bleiben jedoch bis zur Wiederherstellung der Verbindung deaktiviert. Noch nicht synchronisierte Daten können weiterhin von diesem Browser abhängen.","离线模式下会打开已保存的网站界面，但登录、付款、同步、下载及其他在线操作在恢复连接前不可用。尚未同步到服务器的数据可能仍依赖当前浏览器。"],"اشتراک PRO امکانات و دسترسی‌های ویژه PlayVault را فعال می‌کند. دسترسی به فایل‌های میزبانی‌شده فقط برای فایل‌هایی برقرار است که انتشارشان مجاز باشد؛ PRO مجوز دریافت نسخه غیرقانونی بازی‌های پولی نیست.":["A PRO subscription unlocks special PlayVault features and access. Hosted files are available only when distribution is authorized; PRO does not grant access to illegal copies of paid games.","La suscripción PRO activa funciones y accesos especiales de PlayVault. Los archivos alojados solo están disponibles cuando su distribución está autorizada; PRO no permite obtener copias ilegales de juegos de pago.","L’abonnement PRO active des fonctions et accès spéciaux de PlayVault. Les fichiers hébergés ne sont accessibles que si leur distribution est autorisée ; PRO ne donne pas accès à des copies illégales de jeux payants.","Ein PRO-Abonnement schaltet besondere PlayVault-Funktionen und Zugriffe frei. Gehostete Dateien sind nur bei erlaubter Verbreitung verfügbar; PRO berechtigt nicht zum Bezug illegaler Kopien kostenpflichtiger Spiele.","PRO 订阅可启用 PlayVault 的专属功能和访问权限。只有获准分发的托管文件才可访问；PRO 不允许获取付费游戏的非法副本。"]});
Object.assign(rows,{"🧾 رویدادهای مدیریتی":["🧾 Admin events","🧾 Eventos administrativos","🧾 Événements administratifs","🧾 Admin-Ereignisse","🧾 管理事件"],"مدیریت حساب‌ها":["Account management","Gestión de cuentas","Gestion des comptes","Kontoverwaltung","账户管理"]});

Object.assign(rows,{
"سال نو، حال‌وهوای تازه در PlayVault 🎄":["A new year, a fresh look in PlayVault 🎄","Año nuevo, un nuevo estilo en PlayVault 🎄","Nouvelle année, nouveau look sur PlayVault 🎄","Neues Jahr, neuer Look bei PlayVault 🎄","新年，PlayVault 焕然一新 🎄"],
"برف و ستاره‌های زمستانی، ۲۰٪ تخفیف خریدهای جدید Plus و هدیهٔ سه‌روزه برای حساب‌های واجد شرایط.":["Winter snow and stars, 20% off new Plus purchases, and a three-day gift for eligible accounts.","Nieve y estrellas de invierno, 20 % de descuento en nuevas compras Plus y un regalo de tres días para cuentas elegibles.","Neige et étoiles d’hiver, 20 % de réduction sur les nouveaux achats Plus et un cadeau de trois jours pour les comptes éligibles.","Winterlicher Schnee und Sterne, 20 % Rabatt auf neue Plus-Käufe und ein Drei-Tage-Geschenk für berechtigte Konten.","冬日雪花与星光，新的 Plus 购买可享 8 折，符合条件的账户可获赠三天 Plus。"],
"⏳ پایان جشنواره:":["⏳ Festival ends:","⏳ Fin del festival:","⏳ Fin du festival :","⏳ Festivalende:","⏳ 活动结束："],
"در حال محاسبه…":["Calculating…","Calculando…","Calcul…","Wird berechnet…","正在计算…"],
"🎁 دریافت هدیهٔ ۳ روزه Plus":["🎁 Claim your 3-day Plus gift","🎁 Reclama tu regalo Plus de 3 días","🎁 Réclamez votre cadeau Plus de 3 jours","Hol dir dein 3-Tage-Plus-Geschenk","🎁 领取 3 天 Plus 礼物"],
"۲۰٪ تخفیف روی خریدهای جدید Plus":["20% off new Plus purchases","20 % de descuento en nuevas compras Plus","20 % de réduction sur les nouveaux achats Plus","20 % Rabatt auf neue Plus-Käufe","新购 Plus 享 8 折"],
"مبلغ نهایی سفارش در سرور محاسبه می‌شود؛ سفارش‌های باز قبلی مبلغ ثبت‌شده خود را حفظ می‌کنند.":["The final order amount is calculated on the server; existing open orders keep their recorded amount.","El importe final se calcula en el servidor; los pedidos abiertos conservan el importe registrado.","Le montant final est calculé sur le serveur ; les commandes déjà ouvertes conservent leur montant enregistré.","Der endgültige Bestellbetrag wird auf dem Server berechnet; bestehende offene Bestellungen behalten ihren erfassten Betrag.","订单最终金额由服务器计算；已创建的未完成订单保留原有金额。"],
"خرید Pro هنوز فعال نیست؛ تخفیف ۳۰٪ آن تا راه‌اندازی مسیر خرید Pro قابل اعمال نیست.":["Pro checkout is not enabled yet; its 30% discount cannot be applied until Pro purchasing launches.","La compra Pro aún no está habilitada; el descuento del 30 % se aplicará cuando se active su compra.","L’achat Pro n’est pas encore activé ; la réduction de 30 % sera applicable lorsque l’achat Pro sera disponible.","Der Pro-Kauf ist noch nicht aktiviert; der Rabatt von 30 % gilt erst, wenn Pro-Käufe verfügbar sind.","Pro 购买功能尚未启用；只有 Pro 购买上线后才能使用 7 折优惠。"],
"۲۰٪ تخفیف":["20% off","20 % de descuento","20 % de réduction","20 % Rabatt","优惠 20%"],
"۴۹٬۰۰۰ تومان":["49,000 Toman","49.000 Toman","49 000 tomans","49.000 Toman","49,000 土曼"],
"۱۲۹٬۰۰۰ تومان":["129,000 Toman","129.000 Toman","129 000 tomans","129.000 Toman","129,000 土曼"],
"۲۲۹٬۰۰۰ تومان":["229,000 Toman","229.000 Toman","229 000 tomans","229.000 Toman","229,000 土曼"],
"۳۹۹٬۰۰۰ تومان":["399,000 Toman","399.000 Toman","399 000 tomans","399.000 Toman","399,000 土曼"],
"۳۹٬۲۰۰ تومان":["39,200 Toman","39.200 Toman","39 200 tomans","39.200 Toman","39,200 土曼"],
"۱۰۳٬۲۰۰ تومان":["103,200 Toman","103.200 Toman","103 200 tomans","103.200 Toman","103,200 土曼"],
"۱۸۳٬۲۰۰ تومان":["183,200 Toman","183.200 Toman","183 200 tomans","183.200 Toman","183,200 土曼"],
"۳۱۹٬۲۰۰ تومان":["319,200 Toman","319.200 Toman","319 200 tomans","319.200 Toman","319,200 土曼"],
"در حال بررسی حساب و ثبت هدیه…":["Checking your account and applying the gift…","Comprobando tu cuenta y aplicando el regalo…","Vérification du compte et ajout du cadeau…","Dein Konto wird geprüft und das Geschenk wird hinzugefügt…","正在验证账户并添加礼物…"],
"برای دریافت هدیه ابتدا وارد حساب PlayVault شو.":["Sign in to PlayVault first to claim your gift.","Inicia sesión en PlayVault para reclamar tu regalo.","Connectez-vous à PlayVault pour réclamer votre cadeau.","Melde dich bei PlayVault an, um dein Geschenk zu erhalten.","请先登录 PlayVault 领取礼物。"],
"هدیهٔ سه‌روزه Plus با موفقیت به حساب اضافه شد. ✨":["Your three-day Plus gift has been added to your account. ✨","Tu regalo Plus de tres días se añadió a tu cuenta. ✨","Votre cadeau Plus de trois jours a été ajouté à votre compte. ✨","Dein Drei-Tage-Plus-Geschenk wurde deinem Konto hinzugefügt. ✨","三天 Plus 礼物已成功添加到账户。✨"],
"✓ هدیه دریافت شد":["✓ Gift claimed","✓ Regalo reclamado","✓ Cadeau réclamé","✓ Geschenk erhalten","✓ 已领取礼物"],
"این هدیه قبلاً برای این حساب دریافت شده است.":["This gift has already been claimed for this account.","Este regalo ya se reclamó para esta cuenta.","Ce cadeau a déjà été réclamé pour ce compte.","Dieses Geschenk wurde für dieses Konto bereits eingelöst.","此账户已领取过该礼物。"],
"مهلت دریافت هدیه به پایان رسیده است.":["The gift claim period has ended.","El plazo para reclamar el regalo ha terminado.","La période de réclamation du cadeau est terminée.","Der Zeitraum für die Geschenk-Einlösung ist abgelaufen.","礼物领取期限已结束。"],
"دریافت هدیه انجام نشد:":["The gift could not be claimed:","No se pudo reclamar el regalo:","Impossible de réclamer le cadeau :","Das Geschenk konnte nicht eingelöst werden:","无法领取礼物："]
});

const languages=['en','es','fr','de','zh-CN'];
const dictionaries={fa:{}}; for(const [fa,values] of Object.entries(rows)){dictionaries.fa[fa]=fa;languages.forEach((lang,i)=>{(dictionaries[lang]||(dictionaries[lang]={}))[fa]=values[i];});}
Object.assign(dictionaries.fa,{"PLAYVAULT · GAME HUB":"مرکز بازی PlayVault","The world of games,":"دنیای بازی‌ها،","Discover your next game, connect with players, and continue your gaming journey.":"بازی بعدی‌ات را پیدا کن، با بازیکنان ارتباط بگیر و مسیر بازی‌ات را ادامه بده.","Explore games":"گشت‌وگذار در بازی‌ها","Open community":"ورود به انجمن","YOUR PLAYVAULT COMMAND CENTER":"مرکز کنترل PlayVault","Player":"بازیکن","● Personal dashboard":"● داشبورد شخصی","Viewed games":"بازی‌های مشاهده‌شده","Favorites":"علاقه‌مندی‌ها","Library games":"بازی‌های کتابخانه","Unread notifications":"اعلان‌های خوانده‌نشده","CONTINUE EXPLORING":"به کاوش ادامه بده","Recent games":"بازی‌های اخیر","CURATED FOR YOU":"پیشنهادهای ویژهٔ تو","Smart recommendations":"پیشنهادهای هوشمند","LIBRARY":"کتابخانه","Game library":"کتابخانه بازی‌ها","Search and filter games in the PlayVault library":"بازی‌ها را در کتابخانه PlayVault جست‌وجو و فیلتر کن","PLAYVAULT APP":"اپلیکیشن PlayVault","Download PlayVault":"دانلود PlayVault","Choose your platform. Android is available now.":"پلتفرمت را انتخاب کن. اندروید اکنون در دسترس است.","INSTALL":"نصب","iOS · Coming Soon":"iOS · به‌زودی","Not released yet":"هنوز منتشر نشده","Coming Soon":"به‌زودی","Windows · Coming Soon":"ویندوز · به‌زودی","The Android download is served directly from PlayVault’s official GitHub release.":"دانلود اندروید مستقیماً از انتشار رسمی PlayVault در GitHub ارائه می‌شود.","Live catalog status":"وضعیت زندهٔ کاتالوگ","PLAYER ACCOUNT":"حساب بازیکن","Manage your PlayVault account, security, and activity at a glance.":"حساب، امنیت و فعالیت‌های PlayVault را یک‌جا مدیریت کن.","📱 Allow use of device model and brand":"📱 اجازهٔ استفاده از مدل و برند دستگاه","The model, brand, and manufacturer are used only on this device for display compatibility and are not sent to the server":"مدل، برند و سازنده فقط روی همین دستگاه برای سازگاری نمایش استفاده می‌شوند و به سرور ارسال نمی‌شوند.","🌐 PlayVault language":"🌐 زبان PlayVault","ACCOUNT OVERVIEW":"نمای کلی حساب","Account information":"اطلاعات حساب","PRIVATE":"خصوصی","Log in / Sign up":"ورود / ثبت‌نام","Other device":"دستگاه دیگر","Touch":"لمسی","Not reported":"گزارش نشده","NOTIFICATIONS":"اعلان‌ها","🔔 Notification center":"🔔 مرکز اعلان‌ها","Mark all as read":"علامت‌گذاری همه به‌عنوان خوانده‌شده","PLAYVAULT COMMUNITY":"انجمن PlayVault","🌐 Official PlayVault community":"🌐 انجمن رسمی PlayVault","A public discussion space; messages are stored on the server, so do not share private information.":"فضایی عمومی برای گفت‌وگو؛ پیام‌ها روی سرور ذخیره می‌شوند، پس اطلاعات خصوصی را منتشر نکن.","PLAYVAULT CHANNELS":"کانال‌های PlayVault","Search":"جست‌وجو","Choose a channel.":"یک کانال انتخاب کن.","＋ Create new channel":"＋ ساخت کانال جدید","Channel name":"نام کانال","Description":"توضیحات","Category":"دسته‌بندی","Channel type":"نوع کانال","Allow comments":"اجازهٔ نظر دادن","Allow reactions":"اجازهٔ واکنش","Create channel":"ساخت کانال","PLAYVAULT SOCIAL NETWORK":"شبکهٔ اجتماعی PlayVault","Game rooms and groups":"اتاق‌های بازی و گروه‌ها","YOUR MESSAGES":"پیام‌های تو","Chats":"گفت‌وگوها","All":"همه","Unread":"خوانده‌نشده","More chat tools":"ابزارهای بیشتر گفتگو","Sign in to load your conversations.":"برای بارگذاری گفتگوها وارد شو.","Find a player":"پیدا کردن بازیکن","👥 Start a new conversation":"👥 شروع گفت‌وگوی جدید","Sign in to see players.":"برای دیدن بازیکنان وارد شو.","PLAYVAULT PLUS":"پلاس PlayVault","Level up your game":"بازی‌ات را ارتقا بده","Level up":"ارتقا","More features and a unified PlayVault experience.":"امکانات بیشتر و تجربه‌ای یکپارچه در PlayVault.","Account status: sign in to check.":"وضعیت حساب: برای بررسی وارد شو.","✦ MEMBER EXPERIENCE":"✦ تجربهٔ اعضا","CHOOSE YOUR PLAN":"طرح خود را انتخاب کن","Beta prices are indicative; the final amount is determined by the server.":"قیمت‌های بتا تقریبی هستند؛ مبلغ نهایی را سرور تعیین می‌کند.","One month":"یک ماه","Three months":"سه ماه","Six months":"شش ماه","One year":"یک سال","✦ Plus features":"✦ امکانات Plus","About PlayVault":"دربارهٔ PlayVault","🔐 Account security":"🔐 امنیت حساب","Login and registration are handled through Supabase Auth only.":"ورود و ثبت‌نام فقط از طریق Supabase Auth انجام می‌شود.","Passwords are not stored in localStorage.":"رمزهای عبور در localStorage ذخیره نمی‌شوند.","Display information and local settings are separate from login credentials.":"اطلاعات نمایشی و تنظیمات محلی از اطلاعات ورود جدا هستند.","Admin privileges must be verified by the database.":"دسترسی مدیر باید توسط پایگاه داده تأیید شود.","Data backup":"پشتیبان‌گیری از داده‌ها","Download backup":"دریافت نسخهٔ پشتیبان","Restore backup":"بازیابی نسخهٔ پشتیبان","🎮 About PlayVault":"🎮 دربارهٔ PlayVault","Show more":"نمایش بیشتر","✉️ PlayVault contact channels":"✉️ راه‌های ارتباطی PlayVault","Official Telegram channel":"کانال رسمی تلگرام"});
const reverse={}; for(const lang of Object.keys(dictionaries)){reverse[lang]={};for(const [fa,value] of Object.entries(dictionaries[lang]))reverse[lang][value]=fa;}
const phraseKeys=Object.keys(rows).filter(key=>/\s/.test(key)&&key.length>=8).sort((a,b)=>b.length-a.length);
const nodeOriginals=new WeakMap(), attrOriginals=new WeakMap();
let current='fa', applying=false;
function sourceText(value){if(rows[value]!==undefined)return value;for(const lang of languages){const found=reverse[lang][value];if(found)return found;}return value;}
function translateText(original){
 let result=(dictionaries[current]&&dictionaries[current][original])||original;
 if(result===original&&current!=='fa'){
  for(const phrase of phraseKeys){const translated=dictionaries[current]?.[phrase];if(translated&&result.includes(phrase))result=result.split(phrase).join(translated);}
 }
 if(current!=='fa'){
  const sectionNames={en:'Section',es:'Sección',fr:'Section',de:'Abschnitt','zh-CN':'第'};
  result=result.replace(/بخش\s*([0-9۰-۹]+)\s*از\s*([0-9۰-۹]+)/g,(_,n,total)=>current==='zh-CN'?'第'+n+'部分，共'+total+'部分':(sectionNames[current]||'Section')+' '+n+' of '+total);
 }
 return result;
}
function translateNode(node){
 if(!node||node.nodeType!==3)return;
 const raw=node.nodeValue||'', trimmed=raw.trim(); if(!trimmed)return;
 const parent=node.parentElement;if(!parent||parent.closest('script,style,noscript,textarea,[contenteditable="true"],.notranslate,[translate="no"]'))return;
 const saved=nodeOriginals.get(node);const original=saved&&saved.rendered===trimmed?saved.original:sourceText(trimmed);
 const dynamicSection=/بخش\s*[0-9۰-۹]+\s*از\s*[0-9۰-۹]+/.test(original);
 if(!rows[original]&&!dynamicSection&&!phraseKeys.some(phrase=>original.includes(phrase)))return;
 const translated=translateText(original);
 const lead=raw.match(/^\s*/)?.[0]||'',tail=raw.match(/\s*$/)?.[0]||'';
 const next=lead+translated+tail;nodeOriginals.set(node,{original,rendered:translated});if(node.nodeValue!==next)node.nodeValue=next;
}
function translateAttributes(el){
 if(!el||el.nodeType!==1||el.closest('script,style,noscript,.notranslate,[translate="no"]'))return;
 ['placeholder','title','aria-label','alt'].concat((el.matches('button,input[type=button],input[type=submit],input[type=reset]')?['value']:[])).forEach(key=>{
  if(!el.hasAttribute(key))return;let store=attrOriginals.get(el);if(!store){store={};attrOriginals.set(el,store);}
  const raw=el.getAttribute(key),saved=store[key],original=saved&&saved.rendered===raw?saved.original:sourceText(raw);
  if(!rows[original]&&!phraseKeys.some(phrase=>original.includes(phrase)))return;
  const translated=translateText(original);store[key]={original,rendered:translated};
  if(raw!==translated)el.setAttribute(key,translated);
 });
}
function scan(root){
 if(!root)return;
 if(root.nodeType===3){translateNode(root);return;}
 if(root.nodeType===1)translateAttributes(root);
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;while((node=walker.nextNode()))translateNode(node);
 if(root.querySelectorAll)root.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach(translateAttributes);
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
function applyDeviceProfileConsent(){
 let allowed=false;try{allowed=localStorage.getItem('pv_device_profile_consent')==='1';}catch(_){}
 const root=document.documentElement,info=window.__pvNativeAppInfo||{};
 ['pvDeviceBrand','pvDeviceManufacturer','pvDeviceModel','pvDeviceOsVersion'].forEach(key=>root.dataset[key]=allowed?String(info[key.replace(/^pvDevice/,'').replace(/^./,x=>x.toLowerCase())]||'').slice(0,80):'');
 if(!allowed){['pvDeviceBrand','pvDeviceManufacturer','pvDeviceModel','pvDeviceOsVersion'].forEach(key=>delete root.dataset[key]);}
 return allowed;
}
function ensureProfileDeviceInfoControl(){
 const profile=document.getElementById('profile');if(!profile||profile.querySelector('#pvProfileDeviceInfoControl'))return;
 const head=profile.querySelector('.section-head,.pv30-profile-hero')||profile.firstElementChild;if(!head)return;
 const wrap=document.createElement('div');wrap.id='pvProfileDeviceInfoControl';wrap.className='pv-profile-device-info-control panel';wrap.style.cssText='display:grid;gap:7px;margin:12px 0;padding:12px 14px';
 wrap.innerHTML='<label style="display:flex;align-items:center;gap:9px"><input id="pvDeviceInfoConsent" type="checkbox" style="width:auto;margin:0"> 📱 اجازه استفاده از مدل و برند دستگاه</label><small>مدل، برند و سازنده فقط روی همین دستگاه برای سازگاری نمایش استفاده می‌شوند و به سرور ارسال نمی‌شوند.</small>';
 const checkbox=wrap.querySelector('#pvDeviceInfoConsent');checkbox.checked=applyDeviceProfileConsent();
 checkbox.addEventListener('change',()=>{try{localStorage.setItem('pv_device_profile_consent',checkbox.checked?'1':'0');}catch(_){}applyDeviceProfileConsent();});
 head.insertAdjacentElement('afterend',wrap);scan(wrap);
}
function ensureProfileLanguageControl(){const profile=document.getElementById('profile');if(!profile||profile.querySelector('#pvProfileLanguageControl'))return;const head=profile.querySelector('.section-head,.pv30-profile-hero')||profile.firstElementChild;if(!head)return;const wrap=document.createElement('div');wrap.id='pvProfileLanguageControl';wrap.className='pv-profile-language-control panel';wrap.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 0;padding:12px 14px';wrap.innerHTML='<label for="pvLangProfile">🌐 زبان PlayVault</label><select id="pvLangProfile" data-pv-lang-selector aria-label="زبان PlayVault"><option value="fa">فارسی</option><option value="en">English</option><option value="es">Español</option><option value="fr">Français</option><option value="de">Deutsch</option><option value="zh-CN">中文</option></select>';wrap.querySelector('select').addEventListener('change',event=>setLanguage(event.target.value));head.insertAdjacentElement('afterend',wrap);wrap.querySelector('select').value=current;scan(wrap);}
window.PV_I18N={setLanguage,getLanguage:()=>current,detectLanguage,availableLanguages:['fa',...languages],translate:scan,translateText,applyDeviceProfileConsent};
if(typeof window.__pvSetNativeAppInfo!=='function'){
 window.__pvSetNativeAppInfo=function(info){
  window.__pvNativeAppInfo=info||null;
  let userChoice=false;try{userChoice=localStorage.getItem('pv_lang_user_choice')==='1';}catch(_){}
  if(!userChoice&&info&&info.locale)setLanguage(detectLanguage(info.locale),'auto');
  applyDeviceProfileConsent();
 };
}
function boot(){
 const selector=document.getElementById('pvLang');
 if(selector){selector.innerHTML='<option value="fa">فارسی</option><option value="en">English</option><option value="es">Español</option><option value="fr">Français</option><option value="de">Deutsch</option><option value="zh-CN">中文</option>';selector.addEventListener('change',()=>setLanguage(selector.value));}
 let saved='',chosen=false;try{saved=localStorage.getItem('pv_lang')||'';chosen=localStorage.getItem('pv_lang_user_choice')==='1';}catch(_){}
 const nativeLocale=window.__pvNativeAppInfo?.locale;const detected=detectLanguage(nativeLocale||navigator.language||navigator.languages?.[0]);
 setLanguage(saved||detected,chosen?'user':'auto');
 ensureProfileLanguageControl();
 ensureProfileDeviceInfoControl();
 applyDeviceProfileConsent();
 const observer=new MutationObserver(records=>{if(applying)return;applying=true;for(const record of records){if(record.type==='characterData')translateNode(record.target);else if(record.type==='attributes')translateAttributes(record.target);else record.addedNodes.forEach(n=>scan(n));}applying=false;ensureProfileLanguageControl();ensureProfileDeviceInfoControl();});
 observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label','alt','value']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();