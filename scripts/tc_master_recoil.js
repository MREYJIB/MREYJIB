(function () {
    if (!mapi) return;

    // ==========================================
    // إعدادات التحكم المتقدمة - محصنة ضد "الجيتر" و "محاكاة اللمس"
    // ==========================================
    const CONFIG = {
        timing: 40,             // الوقت الذهبي (ثابت دائماً لمنع التسارع)
        initialForce: 0.82,
        normalForce: 1.12,
        boostedForce: 1.32,
        horizontalForce: 0.0,

        // تقنيات متقدمة ضد تضخم المحاكي:
        dampingFactor: 0.15,    // معامل التخميد: يجعل السحب "ناعم" كأنه يد بشرية وليس "نبضات قاسية"
        rampUpDuration: 500,
        boostDelay: 2800,
    };

    // ==========================================
    // بدء الإطلاق
    // ==========================================
    mapi.startgunpress();
    mapi.holdpress();

    let startTime = Date.now();
    let forceAccumulator = 0;
    let smoothedForce = CONFIG.initialForce; // نقطة البداية للتنعيم

    while (true) {
        let loopStart = Date.now();
        let elapsed = loopStart - startTime;

        // 1. حساب القوة "الخام" (Raw Target)
        let rawTarget;
        if (elapsed < CONFIG.rampUpDuration) {
            rawTarget = CONFIG.initialForce + (CONFIG.normalForce - CONFIG.initialForce) * (elapsed / CONFIG.rampUpDuration);
        } else if (elapsed < CONFIG.boostDelay) {
            rawTarget = CONFIG.normalForce;
        } else {
            rawTarget = CONFIG.boostedForce;
        }

        // 2. تطبيق التنعيم (Damping) لتجاوز محاكاة اللمس (Touch Simulation)
        // بدلاً من القفز مباشرة للقوة الجديدة، نتحرك نحوها ببطء (Linear Interpolation)
        // هذا يجعل المحاكي لا يشعر بوجود "سكربت" يضغط بقوة فجائية، فيقلل من تضخيم الارتداد
        smoothedForce = smoothedForce + (rawTarget - smoothedForce) * CONFIG.dampingFactor;

        // 3. نظام الخزان التراكمي (Force Accumulator)
        // لضمان إرسال أرقام صحيحة (1, 2) تمنع أخطاء التقريب داخل المحاكي
        forceAccumulator += smoothedForce;
        let currentPull = Math.floor(forceAccumulator);
        forceAccumulator -= currentPull;

        // 4. تنفيذ السحب (أفقي ثابت 0)
        mapi.startsimpleaimpar(CONFIG.horizontalForce, currentPull, CONFIG.timing);

        // 5. تعويض الوقت الصارم (Time Compensation)
        let executionTime = Date.now() - loopStart;
        let actualSleep = CONFIG.timing - executionTime;

        // فحص حالة الضغط
        if (mapi.keyispress && !mapi.keyispress()) break;

        mapi.sleep(actualSleep > 0 ? actualSleep : 1);

        if (elapsed > 12000) break;
    }

    if (mapi.releasegunpress) mapi.releasegunpress();
})();

/*
💡 نصيحة تقنية للمستخدم:
لأفضل أداء، يرجى تعطيل خاصية "Randomness" أو "Jitter" داخل إعدادات المحاكي نفسه.
السكربت الآن يحتوي على نظام "تخميد" (Damping) ذاتي، وهذا يغنيك عن إعدادات المحاكي
التي قد تسبب تضارباً (Conflict) وتؤدي لتضخم الارتداد.
*/
