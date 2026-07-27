/**
 * 🚀 نظام التليين الهرموني الذكي لمنع الارتداد بدون شد أو انفلات (Harmonic Aim Lubrication - Native Loop Edition)
 *
 * المطور: @MREYJIB
 *
 * حل مشكلة "الشد والانفلات":
 * - التفسير: الشد القوي والانفلات في نهاية الإطلاق في السكربت السابق كان يحدث بسبب استخدام حلقة تكرار داخلية `while (mapi.keyispress())`.
 *   محاكي TC Games يقوم بالفعل بتكرار تشغيل السكربت بالكامل من الخارج طالما الزر مضغوط. عندما نضع حلقة `while` داخلية،
 *   تتداخل الحلقات (Thread Stack & Jitter) مما يؤدي إلى تراكم القوة والضغط بشكل هائل، فيظهر "الشد القوي" ثم "الانفلات" المفاجئ عند ترك الزر.
 *
 * - الحل الإبداعي الجديد:
 *   1. الاعتماد الكامل على التكرار الخارجي للمحاكي (بدون حلقات `while` داخلية بالكامل) لمنع التداخل والضغط.
 *   2. حفظ الذاكرة والترابط الاستمراري (State Persistence): نستخدم الذاكرة المؤقتة للمحاكي `mapi.getglobalmap` و `mapi.setglobalmap`
 *      لتتبع رقم الدورة (cycle) والقيم الكسرية المتراكمة (Accumulator) بسلاسة فائقة بين كل تكرار والآخر.
 *   3. التصفير التلقائي الذكي (Smart Sequence Reset): يكتشف السكربت تلقائياً إذا تركت الإطلاق وبدأت رشة جديدة (إذا مر أكثر من 150 ملي ثانية)
 *      ويقوم بتصفير الذاكرة لتبدأ الرش بنعومة كاملة.
 *   4. تليين جيب هرموني خفيف (Harmonic Aim Lubrication) على المحور الأفقي يمنع تجمد الايم ويزيل الشد تماماً.
 */

(function () {
    if (!mapi) return;

    // ===== [1] القيم الأساسية القابلة للتعديل =====
    var recoilY = 1.0;          // قوة منع الارتداد العمودي (ناعمة جداً وثابتة)
    var timing = 42;            // مدة الانتظار المثالية لـ TC Games بالملي ثانية

    var lubricateX = true;      // تفعيل الترطيب الجيبي لمنع الشد
    var waveAmplitude = 0.6;    // سعة الحركة الأفقية المجهرية (أقل من بكسل للتليين بدون اهتزاز مرئي)
    var waveFrequency = 0.35;   // تردد الموجة الجيبية لمنع تجمد الايم

    // ===== [2] نظام تشغيل وضغط السلاح المدمج =====
    mapi.startgunpress();
    mapi.holdpress();

    // ===== [3] استرجاع وتحديث حالة الذاكرة (State & History Tracking) =====
    var now = Date.now();
    var lastExecutionTime = Number(mapi.getglobalmap("last_exec_time") || 0);
    var cycle = Number(mapi.getglobalmap("aim_cycle") || 0);
    var accumulatedY = Number(mapi.getglobalmap("accum_y") || 0.0);

    // تصفير تلقائي ذكي في حال البدء برش جديد (إذا توقف اللاعب عن الإطلاق لأكثر من 150 ملي ثانية)
    if (now - lastExecutionTime > 150) {
        cycle = 0;
        accumulatedY = 0.0;
    }

    cycle++;

    // ===== [4] تطبيق آلية التليين الهرموني المجهري (Lubrication) =====
    var xPull = 0;
    if (lubricateX) {
        // حركة جيبية متناوبة وناعمة تكسر جمود الحساسية وتمنع الشد
        xPull = Math.round(Math.sin(cycle * waveFrequency) * waveAmplitude);
    }

    // ===== [5] مراكم القوة الكسرية (Fractional Accumulator) العمودية =====
    accumulatedY += recoilY;
    var yPull = Math.floor(accumulatedY);
    accumulatedY -= yPull; // الاحتفاظ بالكسر للدورة التالية لضمان تدفق سلس بدون قفزات مفاجئة

    // ===== [6] إرسال الأوامر الفيزيائية للمحاكي بالتوقيت المثالي =====
    // الخطوة الأولى (النبضة الأولى)
    mapi.startsimpleaimpar(xPull, yPull, 35);
    mapi.sleep(timing);

    // الخطوة الثانية (النبضة الثانية للمحافظة على التدفق)
    mapi.startsimpleaimpar(xPull, yPull, 35);
    mapi.sleep(timing);

    // الخطوة الثالثة والأخيرة لإنهاء الدورة الحالية بنعومة
    mapi.startsimpleaimpar(xPull, yPull, 35);

    // ===== [7] حفظ قيم الذاكرة للدورة القادمة =====
    mapi.setglobalmap("last_exec_time", now);
    mapi.setglobalmap("aim_cycle", cycle);
    mapi.setglobalmap("accum_y", accumulatedY);
})();
