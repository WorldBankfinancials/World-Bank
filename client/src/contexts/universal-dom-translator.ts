import { comprehensiveTranslations } from './universal-translations';
import { commonTranslations, type Language } from './translations';

// Inverse lookup cache: [language]: Map<normalizedEnglishString, translatedString>
const phraseMapCache: Partial<Record<Language, Map<string, string>>> = {};

function getPhraseMap(lang: Language): Map<string, string> {
  if (phraseMapCache[lang]) return phraseMapCache[lang]!;

  const map = new Map<string, string>();
  const enDict = comprehensiveTranslations.en || {};
  const targetDict = comprehensiveTranslations[lang] || {};
  const commonEn = commonTranslations.en || {};
  const commonTarget = commonTranslations[lang] || {};

  // 1. Map from comprehensive translations (English value -> Target value)
  for (const [key, enVal] of Object.entries(enDict)) {
    const targetVal = targetDict[key];
    if (enVal && targetVal) {
      map.set(enVal.trim().toLowerCase(), targetVal);
      // Also map the key itself
      map.set(key.toLowerCase(), targetVal);
    }
  }

  // 2. Map from common translations
  for (const [key, enVal] of Object.entries(commonEn)) {
    const targetVal = commonTarget[key];
    if (enVal && targetVal) {
      const cleanEn = enVal.trim().toLowerCase();
      if (!map.has(cleanEn)) map.set(cleanEn, targetVal);
      if (!map.has(key.toLowerCase())) map.set(key.toLowerCase(), targetVal);
    }
  }

  // 3. Add explicit common banking terminology phrases
  const extraPhrases: [string, Record<Language, string>][] = [
    ['world bank', {
      en: 'World Bank', es: 'World Bank', fr: 'World Bank', de: 'World Bank',
      zh: 'World Bank', ar: 'World Bank', pt: 'World Bank', ru: 'World Bank', ja: 'World Bank', hi: 'World Bank'
    }],
    ['world bank', {
      en: 'World Bank', es: 'World Bank', fr: 'World Bank', de: 'World Bank',
      zh: 'World Bank', ar: 'World Bank', pt: 'World Bank', ru: 'World Bank', ja: 'World Bank', hi: 'World Bank'
    }],
    ['account', {
      en: 'Account', es: 'Cuenta', fr: 'Compte', de: 'Konto',
      zh: '账户', ar: 'الحساب', pt: 'Conta', ru: 'Счёт', ja: '口座', hi: 'खाता'
    }],
    ['balance', {
      en: 'Balance', es: 'Saldo', fr: 'Solde', de: 'Saldo',
      zh: '余额', ar: 'الرصيد', pt: 'Saldo', ru: 'Баланс', ja: '残高', hi: 'शेष'
    }],
    ['receipt', {
      en: 'Receipt', es: 'Recibo', fr: 'Reçu', de: 'Beleg',
      zh: '凭证', ar: 'إيصال', pt: 'Comprovante', ru: 'Квитанция', ja: '領収書', hi: 'रसीद'
    }],
    ['status', {
      en: 'Status', es: 'Estado', fr: 'Statut', de: 'Status',
      zh: '状态', ar: 'الحالة', pt: 'Status', ru: 'Статус', ja: '状態', hi: 'स्थिति'
    }],
    ['pending', {
      en: 'Pending', es: 'Pendiente', fr: 'En Attente', de: 'Ausstehend',
      zh: '待处理', ar: 'معلق', pt: 'Pendente', ru: 'В ожидании', ja: '保留中', hi: 'लंबित'
    }],
    ['active', {
      en: 'Active', es: 'Activo', fr: 'Actif', de: 'Aktiv',
      zh: '活跃', ar: 'نشط', pt: 'Ativo', ru: 'Активен', ja: '有効', hi: 'सक्रिय'
    }],
    ['verified', {
      en: 'Verified', es: 'Verificado', fr: 'Vérifié', de: 'Verifiziert',
      zh: '已认证', ar: 'موثق', pt: 'Verificado', ru: 'Верифицирован', ja: '認証済み', hi: 'सत्यापित'
    }],
    ['unverified', {
      en: 'Unverified', es: 'No Verificado', fr: 'Non Vérifié', de: 'Nicht Verifiziert',
      zh: '未认证', ar: 'غير موثق', pt: 'Não Verificado', ru: 'Не верифицирован', ja: '未認証', hi: 'असत्यापित'
    }],
    ['completed', {
      en: 'Completed', es: 'Completado', fr: 'Terminé', de: 'Abgeschlossen',
      zh: '已完成', ar: 'مكتمل', pt: 'Concluído', ru: 'Завершено', ja: '完了', hi: 'पूर्ण'
    }],
    ['failed', {
      en: 'Failed', es: 'Fallido', fr: 'Échoué', de: 'Fehlgeschlagen',
      zh: '失败', ar: 'فشل', pt: 'Falhou', ru: 'Отклонено', ja: '失敗', hi: 'विफल'
    }],
    ['approve', {
      en: 'Approve', es: 'Aprobar', fr: 'Approuver', de: 'Genehmigen',
      zh: '批准', ar: 'موافقة', pt: 'Aprovar', ru: 'Одобрить', ja: '承認', hi: 'मंजूर करें'
    }],
    ['reject', {
      en: 'Reject', es: 'Rechazar', fr: 'Rejeter', de: 'Ablehnen',
      zh: '拒绝', ar: 'رفض', pt: 'Rejeitar', ru: 'Отклонить', ja: '却下', hi: 'अस्वीकार करें'
    }],
    ['fund', {
      en: 'Fund', es: 'Fondear', fr: 'Approvisionner', de: 'Aufladen',
      zh: '注资', ar: 'تمويل', pt: 'Creditar', ru: 'Пополнить', ja: '入金', hi: 'जमा करें'
    }],
    ['history', {
      en: 'History', es: 'Historial', fr: 'Historique', de: 'Verlauf',
      zh: '历史', ar: 'السجل', pt: 'Histórico', ru: 'История', ja: '履歴', hi: 'इतिहास'
    }],
    ['client / account', {
      en: 'Client / Account', es: 'Cliente / Cuenta', fr: 'Client / Compte', de: 'Kunde / Konto',
      zh: '客户 / 账户', ar: 'العميل / الحساب', pt: 'Cliente / Conta', ru: 'Клиент / Счёт', ja: '顧客 / 口座', hi: 'ग्राहक / खाता'
    }],
    ['account number', {
      en: 'Account Number', es: 'Número de Cuenta', fr: 'Numéro de Compte', de: 'Kontonummer',
      zh: '银行账号', ar: 'رقم الحساب', pt: 'Número da Conta', ru: 'Номер Счёта', ja: '口座番号', hi: 'खाता संख्या'
    }],
    ['available balance', {
      en: 'Available Balance', es: 'Saldo Disponible', fr: 'Solde Disponible', de: 'Verfügbares Guthaben',
      zh: '可用余额', ar: 'الرصيد المتاح', pt: 'Saldo Disponível', ru: 'Доступный Баланс', ja: '利用可能残高', hi: 'उपलब्ध शेष'
    }],
    ['quick actions', {
      en: 'Quick Actions', es: 'Acciones Rápidas', fr: 'Actions Rapides', de: 'Schnellaktionen',
      zh: '快捷操作', ar: 'إجراءات سريعة', pt: 'Ações Rápidas', ru: 'Быстрые Действия', ja: 'クイック操作', hi: 'त्वरित कार्य'
    }],
    ['customer account', {
      en: 'Customer Account', es: 'Cuenta del Cliente', fr: 'Compte Client', de: 'Kundenkonto',
      zh: '客户账户', ar: 'حساب العميل', pt: 'Conta do Cliente', ru: 'Счёт Клиента', ja: '顧客口座', hi: 'ग्राहक खाता'
    }],
    ['description & type', {
      en: 'Description & Type', es: 'Descripción y Tipo', fr: 'Description et Type', de: 'Beschreibung & Typ',
      zh: '描述与类型', ar: 'الوصف والنوع', pt: 'Descrição e Tipo', ru: 'Описание и Тип', ja: '摘要・種類', hi: 'विवरण और प्रकार'
    }],
    ['amount', {
      en: 'Amount', es: 'Monto', fr: 'Montant', de: 'Betrag',
      zh: '金额', ar: 'المبلغ', pt: 'Valor', ru: 'Сумма', ja: '金額', hi: 'राशि'
    }],
    ['timestamp', {
      en: 'Timestamp', es: 'Marca de Tiempo', fr: 'Horodatage', de: 'Zeitstempel',
      zh: '时间戳', ar: 'الوقت', pt: 'Hora', ru: 'Время', ja: '日時', hi: 'समय'
    }],
    ['official receipt', {
      en: 'Official Receipt', es: 'Recibo Oficial', fr: 'Reçu Officiel', de: 'Offizieller Beleg',
      zh: '官方电子凭证', ar: 'الإيصال الرسمي', pt: 'Comprovante Oficial', ru: 'Официальная Квитанция', ja: '公式領収書', hi: 'आधिकारिक रसीद'
    }],
    ['customer accounts portfolio', {
      en: 'Customer Accounts Portfolio', es: 'Cartera de Cuentas de Clientes', fr: 'Portefeuille des Comptes Clients', de: 'Kundenkonten-Portfolio',
      zh: '客户账户组合', ar: 'محفظة حسابات العملاء', pt: 'Portfólio de Contas de Clientes', ru: 'Портфель Счетов Клиентов', ja: '顧客口座ポートフォリオ', hi: 'ग्राहक खाता पोर्टफोलियो'
    }],
    ['global transaction activity stream', {
      en: 'Global Transaction Activity Stream', es: 'Flujo Global de Actividad de Transacciones', fr: 'Flux Global d\'Activité des Transactions', de: 'Globaler Transaktions-Stream',
      zh: '全球交易活动流', ar: 'بث النشاط العالمي للمعاملات', pt: 'Fluxo Global de Atividades', ru: 'Лента Глобальной Активности', ja: '世界取引アクティビティストリーム', hi: 'वैश्विक लेन-देन स्ट्रीम'
    }],
    ['view all transactions', {
      en: 'View All Transactions', es: 'Ver Todas las Transacciones', fr: 'Voir Toutes les Transactions', de: 'Alle Transaktionen Anzeigen',
      zh: '查看所有交易', ar: 'عرض جميع المعاملات', pt: 'Ver Todas as Transações', ru: 'Показать Все Транзакции', ja: '全取引を表示', hi: 'सभी लेन-देन देखें'
    }],
    ['credit / fund account', {
      en: 'Credit / Fund Account', es: 'Acreditar / Fondear Cuenta', fr: 'Créditer / Approvisionner', de: 'Konto Aufladen',
      zh: '账户入账 / 注资', ar: 'إيداع / تمويل الحساب', pt: 'Creditar / Financiar Conta', ru: 'Начислить / Пополнить Счёт', ja: '口座入金 / 資金追加', hi: 'खाते में धनराशि जोड़ें'
    }],
    ['manage all customers', {
      en: 'Manage All Customers', es: 'Gestionar Todos los Clientes', fr: 'Gérer Tous les Clients', de: 'Alle Kunden Verwalten',
      zh: '管理所有客户', ar: 'إدارة جميع العملاء', pt: 'Gerenciar Todos os Clientes', ru: 'Управление Клиентами', ja: '全顧客を管理', hi: 'सभी ग्राहकों का प्रबंधन करें'
    }],
    ['transaction audit & receipts', {
      en: 'Transaction Audit & Receipts', es: 'Auditoría y Recibos', fr: 'Audit et Reçus', de: 'Transaktionsprüfung & Belege',
      zh: '交易审计与凭证', ar: 'تدقيق المعاملات والإيصالات', pt: 'Auditoria e Comprovantes', ru: 'Аудит и Квитанции', ja: '取引監査と領収書', hi: 'लेन-देन ऑडिट और रसीदें'
    }],
    ['live support chat', {
      en: 'Live Support Chat', es: 'Chat de Soporte en Vivo', fr: 'Chat de Support en Direct', de: 'Live-Kundensupport-Chat',
      zh: '在线客服聊天', ar: 'محادثة الدعم المباشر', pt: 'Chat de Suporte ao Vivo', ru: 'Чат Поддержки Клиентов', ja: 'ライブサポート対応', hi: 'लाइव ग्राहक सहायता चैट'
    }],
    ['transfers requiring immediate clearance', {
      en: 'Transfers Requiring Immediate Clearance', es: 'Transferencias que Requieren Compensación Inmediata', fr: 'Virements Nécessitant une Compensation Immédiate', de: 'Dringend Freizugebende Überweisungen',
      zh: '需立即审核清算的汇款', ar: 'تحويلات تتطلب مقاصة فورية', pt: 'Transferências que Exigem Compensação Imediata', ru: 'Переводы, Требующие Срочной Авторизации', ja: '緊急承認が必要な送金', hi: 'तत्काल स्वीकृति की आवश्यकता वाले हस्तांतरण'
    }],
    ['administrator action hub', {
      en: 'Administrator Action Hub', es: 'Centro de Acciones del Administrador', fr: 'Centre d\'Action Administrateur', de: 'Administrator-Aktionszentrum',
      zh: '管理员操作中心', ar: 'مركز عمليات المسؤول', pt: 'Central de Ações do Administrador', ru: 'Центр Действий Администратора', ja: '管理者アクションハブ', hi: 'व्यवस्थापक कार्य केंद्र'
    }],
    ['1-click institutional operations', {
      en: '1-Click Institutional Operations', es: 'Operaciones Institucionales en 1 Clic', fr: 'Opérations Institutionnelles en 1 Clic', de: '1-Klick Institutionelle Aktionen',
      zh: '一键机构操作', ar: 'عمليات مؤسسية بنقرة واحدة', pt: 'Operações Institucionais em 1 Clique', ru: 'Институциональные Действия в 1 Клик', ja: '1クリック機関業務', hi: '1-क्लिक संस्थागत संचालन'
    }],
    ['client dashboard', {
      en: 'Client Dashboard', es: 'Panel de Cliente', fr: 'Tableau de Bord Client', de: 'Kunden-Dashboard',
      zh: '客户仪表板', ar: 'لوحة تحكم العميل', pt: 'Painel do Cliente', ru: 'Панель Клиента', ja: 'お客様ダッシュボード', hi: 'ग्राहक डैशबोर्ड'
    }],
    ['sync & refresh', {
      en: 'Sync & Refresh', es: 'Sincronizar y Actualizar', fr: 'Synchroniser et Actualiser', de: 'Synchronisieren & Aktualisieren',
      zh: '同步并刷新', ar: 'مزامنة وتحديث', pt: 'Sincronizar e Atualizar', ru: 'Синхронизировать и Обновить', ja: '同期と更新', hi: 'सिंक और रीफ़्रेश'
    }],
    ['international banking', {
      en: 'International Banking', es: 'Banca Internacional', fr: 'Banque Internationale', de: 'Internationales Bankwesen',
      zh: '国际银行', ar: 'الخدمات المصرفية الدولية', pt: 'Banca Internacional', ru: 'Международный банкинг', ja: '国際銀行業務', hi: 'अंतर्राष्ट्रीय बैंकिंग'
    }],
    ['valued client', {
      en: 'Valued Client', es: 'Cliente Distinguido', fr: 'Client Privilégié', de: 'Geschätzter Kunde',
      zh: '尊贵客户', ar: 'عميل مميز', pt: 'Cliente Estimado', ru: 'Уважаемый клиент', ja: '大切なお客様', hi: 'प्रतिष्ठित ग्राहक'
    }],
    ['quick actions', {
      en: 'Quick Actions', es: 'Acciones Rápidas', fr: 'Actions Rapides', de: 'Schnellaktionen',
      zh: '快捷操作', ar: 'إجراءات سريعة', pt: 'Ações Rápidas', ru: 'Быстрые действия', ja: 'クイック操作', hi: 'त्वरित क्रियाएं'
    }],
    ['core banking', {
      en: 'Core Banking', es: 'Banca Central', fr: 'Services Bancaires Principaux', de: 'Kernbankengeschäft',
      zh: '核心银行', ar: 'الخدمات المصرفية الأساسية', pt: 'Banca Central', ru: 'Основной банкинг', ja: '基幹バンキング', hi: 'कोर बैंकिंग'
    }],
    ['transfer', {
      en: 'Transfer', es: 'Transferir', fr: 'Transférer', de: 'Überweisen',
      zh: '转账', ar: 'تحويل', pt: 'Transferir', ru: 'Перевод', ja: '振込', hi: 'स्थानांतरण'
    }],
    ['receive', {
      en: 'Receive', es: 'Recibir', fr: 'Recevoir', de: 'Empfangen',
      zh: '接收', ar: 'استلام', pt: 'Receber', ru: 'Получить', ja: '受取', hi: 'प्राप्त करें'
    }],
    ['add money', {
      en: 'Add Money', es: 'Agregar Dinero', fr: 'Ajouter de l\'Argent', de: 'Geld Aufladen',
      zh: '充值资金', ar: 'إضافة أموال', pt: 'Adicionar Dinheiro', ru: 'Пополнить средства', ja: '入金する', hi: 'पैसे जोड़ें'
    }],
    ['live chat', {
      en: 'Live Chat', es: 'Chat en Vivo', fr: 'Chat en Direct', de: 'Live-Chat',
      zh: '在线客服', ar: 'دردشة مباشرة', pt: 'Chat ao Vivo', ru: 'Онлайн-чат', ja: 'ライブチャット', hi: 'लाइव चैट'
    }],
    ['exchange', {
      en: 'Exchange', es: 'Cambio de Divisas', fr: 'Change', de: 'Wechselkurs',
      zh: '外汇兑换', ar: 'صرف العملات', pt: 'Câmbio', ru: 'Обмен валют', ja: '両替', hi: 'मुद्रा विनिमय'
    }],
    ['investments', {
      en: 'Investments', es: 'Inversiones', fr: 'Investissements', de: 'Investitionen',
      zh: '投资理财', ar: 'الاستثمارات', pt: 'Investimentos', ru: 'Инвестиции', ja: '投資', hi: 'निवेश'
    }],
    ['send worldwide', {
      en: 'Send worldwide', es: 'Enviar a todo el mundo', fr: 'Envoyer partout dans le monde', de: 'Weltweit senden',
      zh: '全球汇款', ar: 'إرسال حول العالم', pt: 'Enviar mundialmente', ru: 'Отправка по всему миру', ja: '世界中へ送金', hi: 'दुनिया भर में भेजें'
    }],
    ['request money', {
      en: 'Request money', es: 'Solicitar dinero', fr: 'Demander de l\'argent', de: 'Geld anfordern',
      zh: '请求付款', ar: 'طلب أموال', pt: 'Solicitar dinheiro', ru: 'Запросить средства', ja: '送金を請求', hi: 'पैसे का अनुरोध करें'
    }],
    ['fund account', {
      en: 'Fund account', es: 'Fondear cuenta', fr: 'Approvisionner le compte', de: 'Konto aufladen',
      zh: '账户充值', ar: 'تمويل الحساب', pt: 'Creditar conta', ru: 'Пополнение счёта', ja: '口座へ入金', hi: 'खाते में पैसे डालें'
    }],
    ['customer support', {
      en: 'Customer support', es: 'Atención al cliente', fr: 'Support client', de: 'Kundenservice',
      zh: '客户服务', ar: 'دعم العملاء', pt: 'Suporte ao cliente', ru: 'Служба поддержки', ja: 'カスタマーサポート', hi: 'ग्राहक सहायता'
    }],
    ['currency rates', {
      en: 'Currency rates', es: 'Tasas de cambio', fr: 'Taux de change', de: 'Währungskurse',
      zh: '实时汇率', ar: 'أسعار العملات', pt: 'Taxas de câmbio', ru: 'Курсы валют', ja: '為替レート', hi: 'मुद्रा दरें'
    }],
    ['portfolio view', {
      en: 'Portfolio view', es: 'Ver portafolio', fr: 'Aperçu du portefeuille', de: 'Portfolio-Ansicht',
      zh: '投资组合', ar: 'عرض المحفظة', pt: 'Visão do portfólio', ru: 'Портфель', ja: 'ポートフォリオ表示', hi: 'पोर्टफोलियो दृश्य'
    }],
    ['recent transactions', {
      en: 'Recent Transactions', es: 'Transacciones Recientes', fr: 'Transactions Récentes', de: 'Aktuelle Transaktionen',
      zh: '近期交易', ar: 'المعاملات الأخيرة', pt: 'Transações Recentes', ru: 'Недавние транзакции', ja: '最近の取引', hi: 'हाल के लेनदेन'
    }],
    ['view receipt', {
      en: 'View Receipt', es: 'Ver Recibo', fr: 'Voir le Reçu', de: 'Beleg Anzeigen',
      zh: '查看凭证', ar: 'عرض الإيصال', pt: 'Ver Comprovante', ru: 'Посмотреть квитанцию', ja: '領収書を表示', hi: 'रसीद देखें'
    }],
    ['available', {
      en: 'Available', es: 'Disponible', fr: 'Disponible', de: 'Verfügbar',
      zh: '可用', ar: 'متاح', pt: 'Disponível', ru: 'Доступно', ja: '利用可能', hi: 'उपलब्ध'
    }],
    ['checking account', {
      en: 'Checking Account', es: 'Cuenta Corriente', fr: 'Compte Courant', de: 'Girokonto',
      zh: '支票账户', ar: 'حساب جاري', pt: 'Conta Corrente', ru: 'Текущий счёт', ja: '当座預金口座', hi: 'चालू खाता'
    }],
    ['savings account', {
      en: 'Savings Account', es: 'Cuenta de Ahorros', fr: 'Compte d\'Épargne', de: 'Sparkonto',
      zh: '储蓄账户', ar: 'حساب توفير', pt: 'Conta Poupança', ru: 'Сберегательный счёт', ja: '普通預金口座', hi: 'बचत खाता'
    }],
    ['investment account', {
      en: 'Investment Account', es: 'Cuenta de Inversión', fr: 'Compte d\'Investissement', de: 'Anlagekonto',
      zh: '投资账户', ar: 'حساب استثماري', pt: 'Conta de Investimento', ru: 'Инвестиционный счёт', ja: '投資口座', hi: 'निवेश खाता'
    }],
    ['total balance', {
      en: 'Total Balance', es: 'Saldo Total', fr: 'Solde Total', de: 'Gesamtsaldo',
      zh: '总余额', ar: 'الرصيد الإجمالي', pt: 'Saldo Total', ru: 'Общий баланс', ja: '合計残高', hi: 'कुल शेष'
    }],
    ['my accounts', {
      en: 'Accounts', es: 'Cuentas', fr: 'Comptes', de: 'Konten',
      zh: '我的账户', ar: 'حساباتي', pt: 'Minhas Contas', ru: 'Мои счета', ja: '口座一覧', hi: 'मेरे खाते'
    }],
    ['account number', {
      en: 'Account Number', es: 'Número de Cuenta', fr: 'Numéro de Compte', de: 'Kontonummer',
      zh: '账号', ar: 'رقم الحساب', pt: 'Número da Conta', ru: 'Номер счёта', ja: '口座番号', hi: 'खाता संख्या'
    }],
    ['banking alerts & notifications', {
      en: 'Banking Alerts & Notifications', es: 'Alertas y Notificaciones Bancarias', fr: 'Alertes et Notifications Bancaires', de: 'Bank-Benachrichtigungen',
      zh: '银行提醒与通知', ar: 'تنبيهات وإشعارات مصرفية', pt: 'Alertas e Notificações Bancárias', ru: 'Банковские уведомления', ja: '銀行アラートと通知', hi: 'बैंकिंग अलर्ट और सूचनाएं'
    }],
    ['fdic insured up to $250,000', {
      en: 'FDIC Insured up to $250,000', es: 'Asegurado por la FDIC hasta $250,000', fr: 'Assuré par la FDIC jusqu\'à 250 000 $', de: 'FDIC-versichert bis zu 250.000 $',
      zh: 'FDIC最高提供25万美元保险', ar: 'مؤمن من قبل FDIC حتى 250,000 دولار', pt: 'Segurado pelo FDIC até $250.000', ru: 'Застраховано FDIC на сумму до $250,000', ja: 'FDICにより最大250,000ドルまで保護', hi: 'FDIC द्वारा $250,000 तक बीमाकृत'
    }],
    ['no recent transactions', {
      en: 'No recent transactions', es: 'No hay transacciones recientes', fr: 'Aucune transaction récente', de: 'Keine aktuellen Transaktionen',
      zh: '暂无近期交易记录', ar: 'لا توجد معاملات حديثة', pt: 'Nenhuma transação recente', ru: 'Нет недавних транзакций', ja: '最近の取引はありません', hi: 'कोई हालिया लेनदेन नहीं है'
    }],
    ['regional display language', {
      en: 'Regional Display Language', es: 'Idioma de Visualización Regional', fr: 'Langue d\'Affichage Régionale', de: 'Regionale Anzeigesprache',
      zh: '区域显示语言', ar: 'لغة العرض الإقليمية', pt: 'Idioma de Exibição Regional', ru: 'Региональный язык интерфейса', ja: '地域表示言語', hi: 'क्षेत्रीय प्रदर्शन भाषा'
    }],
    ['language & regional settings', {
      en: 'Language & Regional Settings', es: 'Configuración Regional e Idioma', fr: 'Paramètres Régionaux et de Langue', de: 'Sprach- und Regionaleinstellungen',
      zh: '语言与区域设置', ar: 'إعدادات اللغة والمنطقة', pt: 'Configurações de Idioma e Região', ru: 'Языковые и региональные настройки', ja: '言語と地域の設定', hi: 'भाषा और क्षेत्रीय सेटिंग्स'
    }],
    ['sign out', {
      en: 'Sign Out', es: 'Cerrar Sesión', fr: 'Se Déconnecter', de: 'Abmelden',
      zh: '退出登录', ar: 'تسجيل الخروج', pt: 'Sair', ru: 'Выйти', ja: 'ログアウト', hi: 'लॉग आउट'
    }],
    ['deposit funds & add liquidity', {
      en: 'Deposit Funds & Add Liquidity', es: 'Depositar Fondos y Agregar Liquidez', fr: 'Déposer des Fonds et Ajouter des Liquidités', de: 'Geld Einzahlen & Liquidität Hinzufügen',
      zh: '存入资金并注资', ar: 'إيداع الأموال وإضافة السيولة', pt: 'Depositar Fundos e Adicionar Liquidez', ru: 'Пополнить средства и баланс', ja: '資金入金・流動性追加', hi: 'धनराशि जमा करें और तरलता जोड़ें'
    }],
    ['specify deposit amount', {
      en: 'Specify Deposit Amount', es: 'Especificar Monto del Depósito', fr: 'Spécifier le Montant du Dépôt', de: 'Einzahlungsbetrag Festlegen',
      zh: '指定存款金额', ar: 'حدد مبلغ الإيداع', pt: 'Especificar Valor do Depósito', ru: 'Укажите сумму пополнения', ja: '入金額を指定', hi: 'जमा राशि निर्दिष्ट करें'
    }],
    ['select verified settlement channel', {
      en: 'Select Verified Settlement Channel', es: 'Seleccionar Canal de Liquidación Verificado', fr: 'Sélectionner un Canal de Règlement Vérifié', de: 'Verifizierten Abwicklungskanal Wählen',
      zh: '选择已认证结算渠道', ar: 'اختر قناة التسوية المعتمدة', pt: 'Selecionar Canal de Liquidação Verificado', ru: 'Выберите верифицированный канал расчётов', ja: '認証済み決済チャネルを選択', hi: 'सत्यापित निपटान चैनल चुनें'
    }],
    ['linked bank account', {
      en: 'Linked Bank Account', es: 'Cuenta Bancaria Vinculada', fr: 'Compte Bancaire Lié', de: 'Verknüpftes Bankkonto',
      zh: '已关联银行账户', ar: 'الحساب البنكي المرتبط', pt: 'Conta Bancária Vinculada', ru: 'Привязанный банковский счёт', ja: '連携銀行口座', hi: 'लिंक किया गया बैंक खाता'
    }],
    ['debit card direct deposit', {
      en: 'Debit Card Direct Deposit', es: 'Depósito Directo con Tarjeta de Débito', fr: 'Dépôt Direct par Carte de Débit', de: 'Direkteinzahlung per Debitkarte',
      zh: '借记卡直接充值', ar: 'إيداع مباشر ببطاقة الخصم', pt: 'Depósito Direto por Cartão de Débito', ru: 'Прямое пополнение дебетовой картой', ja: 'デビットカード直接入金', hi: 'डेबिट कार्ड सीधा जमा'
    }],
    ['mobile check clearing', {
      en: 'Mobile Check Clearing', es: 'Compensación de Cheque Móvil', fr: 'Encaissement de Chèque Mobile', de: 'Mobile Scheckeinlösung',
      zh: '手机支票托收清算', ar: 'مقاصة الشيكات عبر الهاتف', pt: 'Compensação de Cheque Móvel', ru: 'Мобильный чек клиринг', ja: 'モバイル小切手決済', hi: 'मोबाइल चेक क्लीयरिंग'
    }],
    ['fedwire inward transfer', {
      en: 'Fedwire Inward Transfer', es: 'Transferencia Entrante Fedwire', fr: 'Virement Entrant Fedwire', de: 'Fedwire-Eingangsüberweisung',
      zh: 'Fedwire进账电汇', ar: 'تحويل وارد عبر فيدواير', pt: 'Transferência de Entrada Fedwire', ru: 'Входящий перевод Fedwire', ja: 'Fedwire 受取電信送金', hi: 'फेडवायर आवक स्थानांतरण'
    }],
    ['instant settlement', {
      en: 'Instant Settlement', es: 'Liquidación Instantánea', fr: 'Règlement Instantané', de: 'Sofortige Abwicklung',
      zh: '实时即时结算', ar: 'تسوية فورية', pt: 'Liquidação Instantânea', ru: 'Мгновенные расчёты', ja: '即時決済', hi: 'तत्काल निपटान'
    }],
    ['review & authorize deposit', {
      en: 'Review & Authorize Deposit', es: 'Revisar y Autorizar Depósito', fr: 'Examiner et Autoriser le Dépôt', de: 'Einzahlung Prüfen & Autorisieren',
      zh: '审核并授权存款', ar: 'مراجعة وتفويض الإيداع', pt: 'Revisar e Autorizar Depósito', ru: 'Проверьте и подтвердите депозит', ja: '入金内容を確認・承認', hi: 'समीक्षा करें और जमा अधिकृत करें'
    }],
    ['electronic fund transfer agreement', {
      en: 'Electronic Fund Transfer Agreement', es: 'Acuerdo de Transferencia Electrónica de Fondos', fr: 'Accord de Virement Électronique de Fonds', de: 'Vereinbarung über Elektronischen Zahlungsverkehr',
      zh: '电子资金转账协议', ar: 'اتفاقية تحويل الأموال إلكترونياً', pt: 'Contrato de Transferência Eletrônica de Fundos', ru: 'Соглашение об электронном переводе средств', ja: '電子資金決済規約', hi: 'इलेक्ट्रॉनिक फंड ट्रांसफर समझौता'
    }],
    ['confirmation receipt', {
      en: 'Confirmation Receipt', es: 'Recibo de Confirmación', fr: 'Reçu de Confirmation', de: 'Bestätigungsbeleg',
      zh: '确认凭单', ar: 'إيصال التأكيد', pt: 'Comprovante de Confirmação', ru: 'Квитанция-подтверждение', ja: '確認受領証', hi: 'पुष्टि रसीद'
    }],
    ['deposit into', {
      en: 'Deposit Into', es: 'Depositar En', fr: 'Déposer Vers', de: 'Einzahlen Auf',
      zh: '存入账户', ar: 'إيداع في', pt: 'Depositar Em', ru: 'Зачислить на', ja: '入金先口座', hi: 'में जमा करें'
    }],
    ['deposit method', {
      en: 'Deposit Method', es: 'Método de Depósito', fr: 'Méthode de Dépôt', de: 'Einzahlungsmethode',
      zh: '存款方式', ar: 'طريقة الإيداع', pt: 'Método de Depósito', ru: 'Способ пополнения', ja: '入金方法', hi: 'जमा विधि'
    }],
    ['deposit amount', {
      en: 'Deposit Amount', es: 'Monto a Depositar', fr: 'Montant à Déposer', de: 'Einzahlungsbetrag',
      zh: '存款金额', ar: 'مبلغ الإيداع', pt: 'Valor do Depósito', ru: 'Сумма депозита', ja: '入金額', hi: 'जमा राशि'
    }],
    ['select destination account', {
      en: 'Select Destination Account', es: 'Seleccionar Cuenta de Destino', fr: 'Sélectionner le Compte de Destination', de: 'Zielkonto Auswählen',
      zh: '选择目标账户', ar: 'اختر الحساب المستلم', pt: 'Selecionar Conta de Destino', ru: 'Выберите счёт зачисления', ja: '受取口座を選択', hi: 'गंतव्य खाता चुनें'
    }],
    ['daily deposit limit', {
      en: 'Daily Deposit Limit', es: 'Límite Diario de Depósito', fr: 'Limite Quotidienne de Dépôt', de: 'Tägliches Einzahlungslimit',
      zh: '每日存款限额', ar: 'الحد اليومي للإيداع', pt: 'Limite Diário de Depósito', ru: 'Дневной лимит пополнения', ja: '1日の入金限度額', hi: 'दैनिक जमा सीमा'
    }],
    ['institutional treasury & operations', {
      en: 'Institutional Treasury & Operations', es: 'Tesorería y Operaciones Institucionales', fr: 'Trésorerie et Opérations Institutionnelles', de: 'Institutionelle Treasury & Operationen',
      zh: '机构财务与运营', ar: 'الخزينة والعمليات المؤسسية', pt: 'Tesouraria e Operações Institucionais', ru: 'Институциональное казначейство и операции', ja: '機関財務・業務オペレーション', hi: 'संस्थागत ट्रेजरी और संचालन'
    }],
    ['institutional treasury & commercial banking', {
      en: 'Institutional Treasury & Commercial Banking', es: 'Tesorería Institucional y Banca Comercial', fr: 'Trésorerie Institutionnelle et Banque Commerciale', de: 'Institutionelle Treasury & Geschäftsbank',
      zh: '机构财资与商业银行', ar: 'الخزينة المؤسسية والخدمات المصرفية التجارية', pt: 'Tesouraria Institucional e Banco Comercial', ru: 'Институциональное казначейство и коммерческий банкинг', ja: '機関財務・商業銀行業務', hi: 'संस्थागत ट्रेजरी और वाणिज्यिक बैंकिंग'
    }],
    ['security verification pin', {
      en: 'Security Verification PIN', es: 'PIN de Verificación de Seguridad', fr: 'PIN de Vérification de Sécurité', de: 'Sicherheits-PIN',
      zh: '安全验证密码', ar: 'رمز PIN للتحقق الأمني', pt: 'PIN de Verificação de Segurança', ru: 'PIN-код безопасности', ja: 'セキュリティ認証PIN', hi: 'सुरक्षा सत्यापन पिन'
    }],
    ['enter your 4-digit pin to continue', {
      en: 'Enter your 4-digit PIN to continue', es: 'Ingrese su PIN de 4 dígitos para continuar', fr: 'Entrez votre code PIN à 4 chiffres pour continuer', de: 'Geben Sie Ihre 4-stellige PIN ein, um fortzufahren',
      zh: '请输入您的4位PIN码以继续', ar: 'أدخل رمز PIN المكون من 4 أرقام للمتابعة', pt: 'Digite seu PIN de 4 dígitos para continuar', ru: 'Введите 4-значный PIN-код для продолжения', ja: '続行するには4桁のPINを入力してください', hi: 'जारी रखने के लिए अपना 4-अंकीय पिन दर्ज करें'
    }],
    ['select staff profile to sign in', {
      en: 'Select Staff Profile to Sign In', es: 'Seleccione Perfil del Personal para Iniciar Sesión', fr: 'Sélectionnez un Profil Personnel pour Vous Connecter', de: 'Mitarbeiterprofil für Anmeldung Auswählen',
      zh: '选择员工身份快速登录', ar: 'اختر ملف الموظف لتسجيل الدخول', pt: 'Selecione o Perfil do Funcionário para Entrar', ru: 'Выберите профиль сотрудника для входа', ja: 'ログインする職員プロファイルを選択', hi: 'साइन इन करने के लिए स्टाफ प्रोफ़ाइल चुनें'
    }],
    ['display & regional preferences', {
      en: 'Display & Regional Preferences', es: 'Preferencias de Pantalla y Región', fr: 'Préférences d\'Affichage et Régionales', de: 'Anzeige- & Regionaleinstellungen',
      zh: '显示与区域偏好', ar: 'تفضيلات العرض والمنطقة', pt: 'Preferências de Exibição e Regionais', ru: 'Параметры интерфейса и региона', ja: '表示・地域設定', hi: 'प्रदर्शन और क्षेत्रीय प्राथमिकताएं'
    }],
    ['preferred currency', {
      en: 'Preferred Currency', es: 'Moneda Preferida', fr: 'Devise Préférée', de: 'Bevorzugte Währung',
      zh: '首选法定货币', ar: 'العملة المفضلة', pt: 'Moeda Preferida', ru: 'Предпочтительная валюта', ja: '優先通貨', hi: 'पसंदीदा मुद्रा'
    }],
    ['notification preferences', {
      en: 'Notification Preferences', es: 'Preferencias de Notificación', fr: 'Préférences de Notification', de: 'Benachrichtigungseinstellungen',
      zh: '通知推送设置', ar: 'تفضيلات الإشعارات', pt: 'Preferências de Notificação', ru: 'Настройки уведомлений', ja: '通知設定', hi: 'अधिसूचना प्राथमिकताएं'
    }],
    ['privacy settings', {
      en: 'Privacy Settings', es: 'Configuración de Privacidad', fr: 'Paramètres de Confidentialité', de: 'Datenschutzeinstellungen',
      zh: '隐私保护设置', ar: 'إعدادات الخصوصية', pt: 'Configurações de Privacidade', ru: 'Настройки конфиденциальности', ja: 'プライバシー設定', hi: 'गोपनीयता सेटिंग्स'
    }],
    ['security settings', {
      en: 'Security Settings', es: 'Configuración de Seguridad', fr: 'Paramètres de Sécurité', de: 'Sicherheitseinstellungen',
      zh: '安全中心设置', ar: 'إعدادات الأمان', pt: 'Configurações de Segurança', ru: 'Настройки безопасности', ja: 'セキュリティ設定', hi: 'सुरक्षा सेटिंग्स'
    }],
    ['session timeout', {
      en: 'Session Timeout', es: 'Tiempo de Espera de Sesión', fr: 'Expiration de Session', de: 'Sitzungs-Timeout',
      zh: '会话超时时间', ar: 'مهلة الجلسة', pt: 'Tempo Limite da Sessão', ru: 'Таймаут сеанса', ja: 'セッションタイムアウト', hi: 'सत्र समाप्ति समय'
    }],
    ['biometric authentication', {
      en: 'Biometric Authentication', es: 'Autenticación Biométrica', fr: 'Authentification Biométrique', de: 'Biometrische Authentifizierung',
      zh: '生物识别认证', ar: 'المصادقة البيومترية', pt: 'Autenticação Biométrica', ru: 'Биометрическая аутентификация', ja: '生体認証', hi: 'बायोमेट्रिक प्रमाणीकरण'
    }],
    ['save preferences', {
      en: 'Save Preferences', es: 'Guardar Preferencias', fr: 'Enregistrer les Préférences', de: 'Einstellungen Speichern',
      zh: '保存偏好设置', ar: 'حفظ التفضيلات', pt: 'Salvar Preferências', ru: 'Сохранить настройки', ja: '設定を保存', hi: 'प्राथमिकताएं सहेजें'
    }],
    ['preferences updated', {
      en: 'Preferences Updated', es: 'Preferencias Actualizadas', fr: 'Préférences Mises à Jour', de: 'Einstellungen Aktualisiert',
      zh: '偏好设置已更新', ar: 'تم تحديث التفضيلات', pt: 'Preferências Atualizadas', ru: 'Настройки обновлены', ja: '設定を更新しました', hi: 'प्राथमिकताएं अपडेट की गईं'
    }],
    ['return to dashboard', {
      en: 'Return to Dashboard', es: 'Volver al Panel', fr: 'Retour au Tableau de Bord', de: 'Zurück zum Dashboard',
      zh: '返回仪表板', ar: 'العودة إلى لوحة التحكم', pt: 'Voltar ao Painel', ru: 'Вернуться в панель', ja: 'ダッシュボードに戻る', hi: 'डैशबोर्ड पर वापस जाएं'
    }],
    ['close', {
      en: 'Close', es: 'Cerrar', fr: 'Fermer', de: 'Schließen',
      zh: '关闭', ar: 'إغلاق', pt: 'Fechar', ru: 'Закрыть', ja: '閉じる', hi: 'बंद करें'
    }],
    ['print receipt', {
      en: 'Print Receipt', es: 'Imprimir Recibo', fr: 'Imprimer le Reçu', de: 'Beleg Drucken',
      zh: '打印凭证', ar: 'طباعة الإيصال', pt: 'Imprimir Comprovante', ru: 'Печать квитанции', ja: '領収書を印刷', hi: 'रसीद प्रिंट करें'
    }],
    ['download receipt', {
      en: 'Download Receipt', es: 'Descargar Recibo', fr: 'Télécharger le Reçu', de: 'Beleg Herunterladen',
      zh: '下载电子凭证', ar: 'تحميل الإيصال', pt: 'Baixar Comprovante', ru: 'Скачать квитанцию', ja: '領収書をダウンロード', hi: 'रसीद डाउनलोड करें'
    }],
  ];

  for (const [phrase, translations] of extraPhrases) {
    const cleanKey = phrase.toLowerCase().trim();
    const val = translations[lang];
    if (val) {
      map.set(cleanKey, val);
    }
  }

  phraseMapCache[lang] = map;
  return map;
}

// Helper to escape regex special characters
function escapeReg(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function translateString(text: string, lang: Language): string {
  if (!text || lang === 'en') return text;

  const trimmed = text.trim();
  if (!trimmed || trimmed.length === 0) return text;

  // Don't translate pure numbers or currency figures (e.g., "$1,234.56", "100.00", "123456")
  if (/^[$€£¥₹]?\s*[\d,]+(\.\d+)?\s*[%]?$/.test(trimmed)) {
    return text;
  }

  const map = getPhraseMap(lang);
  const lower = trimmed.toLowerCase();

  // 1. Direct phrase match
  if (map.has(lower)) {
    const translation = map.get(lower)!;
    const leading = text.match(/^\s*/)?.[0] || '';
    const trailing = text.match(/\s*$/)?.[0] || '';
    return leading + translation + trailing;
  }

  // 2. Normalize punctuation / underscores (e.g. "recent_transactions" or "Client / Account")
  const normKey = lower.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  if (map.has(normKey)) {
    const translation = map.get(normKey)!;
    const leading = text.match(/^\s*/)?.[0] || '';
    const trailing = text.match(/\s*$/)?.[0] || '';
    return leading + translation + trailing;
  }

  // 3. Check for trailing emojis (e.g., "Welcome, Vivian 👋" or "Active 🟢")
  const emojiMatch = trimmed.match(/^([\s\S]+?)\s*([\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]+)$/u);
  if (emojiMatch) {
    const base = emojiMatch[1];
    const emoji = emojiMatch[2];
    const translatedBase = translateString(base, lang);
    if (translatedBase !== base) {
      return `${translatedBase} ${emoji}`;
    }
  }

  // 4. Check for label-value structures separated by colon (e.g. "Account Number: 104829" or "ID: 9281")
  if (trimmed.includes(': ')) {
    const parts = trimmed.split(': ');
    const label = parts[0].trim().toLowerCase();
    const rest = parts.slice(1).join(': ');
    if (map.has(label)) {
      const translatedLabel = map.get(label)!;
      return `${translatedLabel}: ${rest}`;
    }
  }

  // 5. Check for compound phrases with delimiters (e.g. " · ", " • ", " | ", "\n")
  for (const delim of [' · ', ' • ', ' | ', '\n']) {
    if (trimmed.includes(delim)) {
      const parts = trimmed.split(delim);
      const translatedParts = parts.map(p => translateString(p, lang));
      if (translatedParts.some((p, i) => p !== parts[i])) {
        return translatedParts.join(delim);
      }
    }
  }

  // 6. Check for embedded count badges like "Customers (15)" or "Pending Clearances (3)"
  const parenMatch = trimmed.match(/^(.+?)\s*\(([0-9+]+)\)$/);
  if (parenMatch) {
    const baseText = parenMatch[1].trim().toLowerCase();
    const count = parenMatch[2];
    if (map.has(baseText)) {
      const translatedBase = map.get(baseText)!;
      const leading = text.match(/^\s*/)?.[0] || '';
      const trailing = text.match(/\s*$/)?.[0] || '';
      return `${leading}${translatedBase} (${count})${trailing}`;
    }
  }

  // 7. Check for "Welcome, [Name]" pattern
  if (lower.startsWith('welcome, ') || lower.startsWith('welcome ')) {
    const welcomeWord = map.get('welcome') || (lang === 'es' ? 'Bienvenido' : lang === 'fr' ? 'Bienvenue' : lang === 'de' ? 'Willkommen' : lang === 'zh' ? '欢迎' : lang === 'ar' ? 'أهلاً بك' : lang === 'pt' ? 'Bem-vindo' : lang === 'ru' ? 'Добро пожаловать' : lang === 'ja' ? 'ようこそ' : 'स्वागत है');
    const namePart = trimmed.substring(trimmed.indexOf(' ') + 1);
    return `${welcomeWord}, ${namePart}`;
  }

  // 8. Sentence-by-sentence splitting if multiple sentences exist
  if (/[.!?]\s+[A-Z]/.test(trimmed)) {
    const sentences = trimmed.split(/(?<=[.!?])\s+/);
    if (sentences.length > 1) {
      const translatedSentences = sentences.map(s => translateString(s, lang));
      if (translatedSentences.some((s, i) => s !== sentences[i])) {
        return translatedSentences.join(' ');
      }
    }
  }

  // 9. Subphrase translation for multi-word text
  if (trimmed.length > 5 && !/^[0-9$€£¥₹\s.,%+-]+$/.test(trimmed)) {
    let working = trimmed;
    let anyReplaced = false;

    // Iterate over matching phrases
    for (const [key, translation] of map.entries()) {
      if (key.length >= 4 && working.toLowerCase().includes(key)) {
        const regex = new RegExp(`\\b${escapeReg(key)}\\b`, 'gi');
        if (regex.test(working)) {
          working = working.replace(regex, translation);
          anyReplaced = true;
        }
      }
    }

    if (anyReplaced) {
      const leading = text.match(/^\s*/)?.[0] || '';
      const trailing = text.match(/\s*$/)?.[0] || '';
      return leading + working + trailing;
    }
  }

  return text;
}

// ─── Universal DOM Tree Auto-Translator ──────────────────────────────────────

let activeObserver: MutationObserver | null = null;
let currentActiveLanguage: Language = 'en';
let isTranslating = false;

declare global {
  interface Node {
    __wbOrigText?: string;
    __wbTranslatedLang?: string;
  }
  interface Element {
    __wbOrigPlaceholder?: string;
    __wbPlaceholderLang?: string;
    __wbOrigTitle?: string;
    __wbTitleLang?: string;
  }
}

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  const tag = el.tagName.toLowerCase();
  return (
    tag === 'script' ||
    tag === 'style' ||
    tag === 'noscript' ||
    tag === 'code' ||
    tag === 'pre' ||
    tag === 'svg' ||
    tag === 'path' ||
    tag === 'iframe' ||
    el.getAttribute('contenteditable') === 'true'
  );
}

export function translateDomTree(root: HTMLElement | Document, lang: Language) {
  if (isTranslating || typeof document === 'undefined') return;
  isTranslating = true;

  try {
    // 1. If English, restore all original text nodes
    if (lang === 'en') {
      const walker = document.createTreeWalker(
        root instanceof Document ? root.body : root,
        NodeFilter.SHOW_TEXT,
        null
      );
      let node: Node | null;
      while ((node = walker.nextNode())) {
        if (node.__wbOrigText !== undefined) {
          node.textContent = node.__wbOrigText;
          node.__wbTranslatedLang = 'en';
        }
      }

      // Restore placeholders
      const inputs = (root instanceof Document ? root : root).querySelectorAll('input, textarea');
      inputs.forEach((inp) => {
        const el = inp as HTMLInputElement | HTMLTextAreaElement;
        if (el.__wbOrigPlaceholder !== undefined) {
          el.placeholder = el.__wbOrigPlaceholder;
          el.__wbPlaceholderLang = 'en';
        }
      });
      return;
    }

    // 2. Translate text nodes to target language safely
    const targetRoot = root instanceof Document ? root.body : root;
    if (!targetRoot) return;

    const walker = document.createTreeWalker(
      targetRoot,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (n) => {
          if (!n.parentElement || shouldSkipElement(n.parentElement)) {
            return NodeFilter.FILTER_REJECT;
          }
          const content = n.textContent?.trim();
          if (!content || content.length === 0) {
            return NodeFilter.FILTER_SKIP;
          }
          // Do not mutate pure numeric, currency or date strings
          if (/^[\$\€\£\¥\₹]?\s*[\d,.-]+(\s*[A-Z]{3})?$/.test(content)) {
            return NodeFilter.FILTER_SKIP;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    let textNode: Node | null;
    while ((textNode = walker.nextNode())) {
      if (textNode.__wbOrigText === undefined) {
        textNode.__wbOrigText = textNode.textContent || '';
      }

      if (textNode.__wbTranslatedLang !== lang) {
        const orig = textNode.__wbOrigText;
        const translated = translateString(orig, lang);
        if (translated !== orig && textNode.textContent !== translated) {
          textNode.textContent = translated;
        }
        textNode.__wbTranslatedLang = lang;
      }
    }

    // 3. Translate placeholders on inputs/textareas
    const inputs = (root instanceof Document ? root : root).querySelectorAll('input, textarea');
    inputs.forEach((inp) => {
      const el = inp as HTMLInputElement | HTMLTextAreaElement;
      if (el.placeholder) {
        if (el.__wbOrigPlaceholder === undefined) {
          el.__wbOrigPlaceholder = el.placeholder;
        }
        if (el.__wbPlaceholderLang !== lang) {
          const translated = translateString(el.__wbOrigPlaceholder, lang);
          if (translated !== el.__wbOrigPlaceholder) {
            el.placeholder = translated;
          }
          el.__wbPlaceholderLang = lang;
        }
      }
    });
  } catch (err) {
    console.warn('DOM translation encountered minor issue:', err);
  } finally {
    isTranslating = false;
  }
}

export function startUniversalDomTranslator(lang: Language) {
  currentActiveLanguage = lang;

  if (typeof document === 'undefined') return;

  // If already observing, disconnect previous observer
  if (activeObserver) {
    activeObserver.disconnect();
    activeObserver = null;
  }

  // If English, restore original and do not run background observer
  if (lang === 'en') {
    translateDomTree(document, 'en');
    return;
  }

  // Immediately translate current document body
  translateDomTree(document, lang);

  // Safe throttled observer on additions/removals and characterData
  let timeoutId: any = null;
  activeObserver = new MutationObserver(() => {
    if (isTranslating || currentActiveLanguage === 'en') return;
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      if (activeObserver) activeObserver.disconnect();
      translateDomTree(document, currentActiveLanguage);
      if (activeObserver && typeof document !== 'undefined') {
        activeObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
      }
    }, 120);
  });

  activeObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });
}

export function stopUniversalDomTranslator() {
  if (activeObserver) {
    activeObserver.disconnect();
    activeObserver = null;
  }
  if (typeof document !== 'undefined') {
    translateDomTree(document, 'en');
  }
}
