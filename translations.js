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

const languages=['en','es','fr','de','zh-CN'];
const dictionaries={fa:{}}; for(const [fa,values] of Object.entries(rows)){dictionaries.fa[fa]=fa;languages.forEach((lang,i)=>{(dictionaries[lang]||(dictionaries[lang]={}))[fa]=values[i];});}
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
 return result;
}
function translateNode(node){
 if(!node||node.nodeType!==3)return;
 const raw=node.nodeValue||'', trimmed=raw.trim(); if(!trimmed)return;
 const parent=node.parentElement;if(!parent||parent.closest('script,style,noscript,textarea,[contenteditable="true"],.notranslate,[translate="no"]'))return;
 const saved=nodeOriginals.get(node);const original=saved&&saved.rendered===trimmed?saved.original:sourceText(trimmed);
 if(!rows[original]&&!phraseKeys.some(phrase=>original.includes(phrase)))return;
 const translated=translateText(original);
 const lead=raw.match(/^\s*/)?.[0]||'',tail=raw.match(/\s*$/)?.[0]||'';
 const next=lead+translated+tail;nodeOriginals.set(node,{original,rendered:translated});if(node.nodeValue!==next)node.nodeValue=next;
}
function translateAttributes(el){
 if(!el||el.nodeType!==1||el.closest('script,style,noscript,.notranslate,[translate="no"]'))return;
 ['placeholder','title','aria-label','alt'].forEach(key=>{
  if(!el.hasAttribute(key))return;let store=attrOriginals.get(el);if(!store){store={};attrOriginals.set(el,store);}
  const raw=el.getAttribute(key),saved=store[key],original=saved&&saved.rendered===raw?saved.original:sourceText(raw);
  if(!rows[original]&&!phraseKeys.some(phrase=>original.includes(phrase)))return;
  const translated=translateText(original);store[key]={original,rendered:translated};
  el.setAttribute(key,translated);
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
 const observer=new MutationObserver(records=>{if(applying)return;applying=true;for(const record of records){if(record.type==='characterData')translateNode(record.target);else record.addedNodes.forEach(n=>scan(n));}applying=false;ensureProfileLanguageControl();ensureProfileDeviceInfoControl();});
 observer.observe(document.body,{subtree:true,childList:true,characterData:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();