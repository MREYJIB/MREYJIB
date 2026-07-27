/**
 * 🚀 نظام التليين الهرموني ومنع الارتداد الذكي (Anti-Recoil with Harmonic Aim Lubrication)
 *
 * المطور: @MREYJIB
 * المفهوم الإبداعي:
 * 1. التليين الهرموني المجهري (Harmonic Aim Lubrication):
 *    - المشكلة: التصلب والشد (Stiffness/Tension) يحدث لأن السحب يكون مستقيماً تماماً على المحور العمودي (Y)،
 *      مما يقفل المحرك اللمسي للمحاكي ويصعب الحركة الأفقية.
 *    - الحل: إضافة موجة تموجية مجهرية متناوبة (Micro-Oscillation) على المحور الأفقي (X).
 *      هذا "يُليّن" محرك الحساسية ويبقيه بحالة نشطة ومرنة، مما يلغي الشد تماماً ويسمح لك بنقل الايم بسلاسة مطلقة يميناً ويساراً أثناء الإطلاق.
 *
 * 2. مراكم القوة الكسرية (Fractional Force Accumulator - PWM Logic):
 *    - يسمح بإدخال ارتداد غير صحيح (كسري مثل 1.35) ليقوم النظام بتوزيعه بنبضات مجهرية ناعمة تحاكي اليد البشرية،
 *      ويمنع أخطاء التقريب والارتجاج (Inflation) في المحاكي.
 *
 * 3. التعويض الزمني الذكي (Precise Time Compensation):
 *    - يعتمد على قياس الوقت الفعلي بالملي ثانية عبر Date.now() للتحكم بمدة النوم (Sleep) بدقة تامة،
 *      مما يقضي على تأخر الاستجابة (Input Lag) الناتج عن تفاوت الفريمات.
 */

(function () {
    if (!mapi) return;

    // ===== [1] القيم الأساسية القابلة للتخصيص =====
    var recoilY = 1.35;        // قوة منع الارتداد العمودي (تدعم الكسور لنعومة فائقة)
    var timing = 40;           // التوقيت المثالي للحلقة بالملي ثانية لمنع البطء والتعجيل

    // ===== [2] إعدادات التليين المجهري (Lubrication) لمنع الشد =====
    var lubricateX = true;     // تفعيل نظام تليين المحور الأفقي
    var waveAmplitude = 0.8;   // سعة الموجة (أقل من بكسل واحد لمنع أي اهتزاز مرئي مع تليين تام)
    var waveFrequency = 0.25;  // تردد الموجة الجيبية للتليين

    // ===== [3] نظام الإطلاق والضغط =====
    mapi.startgunpress();
    mapi.holdpress();

    // ===== [4] مراكم القوة والمتغيرات الحركية =====
    var accumulatedY = 0;
    var startTime = Date.now();
    var cycle = 0;

    // ===== [5] حلقة التحكم المستمرة والتفاعلية =====
    // تعمل الحلقة بذكاء وديناميكية طالما أن زر الإطلاق مضغوط
    while (mapi.keyispress()) {
        cycle++;
        var currentTime = Date.now();
        var elapsed = currentTime - startTime;

        // أ. حساب حركة التليين الأفقي (X-Axis Lubrication) لمنع تجمد الايم والشد
        var xPull = 0;
        if (lubricateX) {
            // توليد نبضة مجهرية ناعمة تعتمد على الدالة الجيبية لترطيب حركة الماوس
            xPull = Math.round(Math.sin(cycle * waveFrequency) * waveAmplitude);
        }

        // ب. توزيع القوة العمودية بدقة متناهية عبر مراكم القوة (Y-Axis Accumulator)
        accumulatedY += recoilY;
        var yPull = Math.floor(accumulatedY);
        accumulatedY -= yPull; // ترحيل الكسر المتبقي للحلقة التالية لتجنب القفزات المفاجئة

        // ج. إرسال الأوامر الفيزيائية للمحاكي
        if (yPull > 0 || xPull !== 0) {
            // استخدام التوقيت التكيفي الذكي
            mapi.startsimpleaimpar(xPull, yPull, 35);
        }

        // د. معادلة التعويض الزمني الذكي (Jitter Compensation)
        var nextExpectedTime = startTime + (cycle * timing);
        var sleepDuration = nextExpectedTime - Date.now();

        if (sleepDuration > 0) {
            mapi.sleep(sleepDuration);
        } else {
            // في حال وجود ضغط على المعالج، انتظر حداً أدنى للحفاظ على استقرار اللعبة
            mapi.sleep(1);
        }
    }
})();
