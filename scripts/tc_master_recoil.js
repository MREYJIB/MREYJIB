(function () {
    if (!mapi) return;

    // ==========================================
    // إعدادات التحكم - تحكم هنا في "قوة" السحب
    // ==========================================
    const CONFIG = {
        timing: 40,             // الوقت المثالي (40ms) لمنع الانزلاق والتسارع
        initialForce: 0.85,     // القوة عند أول رصاصة (الركلة الأولى)
        normalForce: 1.15,      // القوة أثناء الرش المستمر
        boostedForce: 1.35,     // قوة إضافية بعد 2.5 ثانية (للرصاصات الأخيرة المتشتتة)
        horizontalForce: 0.0,   // صفر تماماً لإيقاف التضخم الأفقي
        rampUpDuration: 400,    // مدة الوصول من القوة الأولى إلى الأساسية (بالملي ثانية)
        boostDelay: 2500,       // متى يبدأ السلاح بالتشتت الصعب (بالملي ثانية)
    };

    // ==========================================
    // بدء الإطلاق
    // ==========================================
    mapi.startgunpress();
    mapi.holdpress();

    let startTime = Date.now();
    let forceAccumulator = 0;

    // حلقة التحكم
    while (true) {
        let loopStart = Date.now();
        let elapsed = loopStart - startTime;

        // 1. حساب القوة المطلوبة (Dynamic Recoil Curve)
        let targetForce;
        if (elapsed < CONFIG.rampUpDuration) {
            // تصاعد ناعم من الركلة الأولى للأساسية
            targetForce = CONFIG.initialForce + (CONFIG.normalForce - CONFIG.initialForce) * (elapsed / CONFIG.rampUpDuration);
        } else if (elapsed < CONFIG.boostDelay) {
            targetForce = CONFIG.normalForce;
        } else {
            targetForce = CONFIG.boostedForce;
        }

        // 2. السحر: نظام الخزان التراكمي (Force Accumulator)
        // المحاكي يخطئ في قراءة الفواصل (مثل 1.2)، لذا نجمعها ونرسل أرقام صحيحة فقط (1 أو 2)
        // هذا يمنع "تضخم" الارتداد ويجعله ناعم جداً مثل الماوس الحقيقي
        forceAccumulator += targetForce;
        let currentPull = Math.floor(forceAccumulator);
        forceAccumulator -= currentPull;

        // 3. تنفيذ السحب (أفقي 0 لتثبيت السلاح في المنتصف)
        mapi.startsimpleaimpar(CONFIG.horizontalForce, currentPull, CONFIG.timing);

        // 4. تعويض الوقت الصارم (Time Compensation)
        // يضمن أن كل دورة هي 40ms بالضبط، مما يلغي "التسارع" الناتج عن تأخر المعالجة
        let executionTime = Date.now() - loopStart;
        let actualSleep = CONFIG.timing - executionTime;

        // فحص ما إذا كان المستخدم لا يزال ضاغطاً (لإيقاف السكربت فوراً)
        if (mapi.keyispress && !mapi.keyispress()) break;

        mapi.sleep(actualSleep > 0 ? actualSleep : 1);

        // أمان: التوقف بعد 12 ثانية (أطول من أي مخزن رصاص)
        if (elapsed > 12000) break;
    }

    if (mapi.releasegunpress) mapi.releasegunpress();
})();
