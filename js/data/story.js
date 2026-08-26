/* ============================================================
   הסיפור — קאט־סצנות בעברית
   כל "ביט" מגדיר רקע, שחקנים, תנועות ודיאלוג.
   ============================================================ */
(function (G) {
  'use strict';

  const GY = 366;   /* קו הקרקע בקאט־סצנות */

  function friend(id, x, anim, facing, extra) {
    return Object.assign({ id, x, y: GY, anim: anim || 'idle', facing: facing == null ? 1 : facing, scale: 1.1 }, extra || {});
  }

  G.STORY = {

    /* ============ פרולוג ============ */
    intro: {
      music: 'title',
      beats: [
        {
          bg: 'greenhill', camX: 0,
          actors: [
            friend('sonic', 300, 'idle', 1, { scale: 1.3 }),
            friend('tails', 420, 'idle', -1),
            friend('knuckles', 530, 'idle', -1),
            friend('amy', 640, 'idle', -1),
            friend('cream', 740, 'idle', -1),
            friend('silver', 200, 'idle', 1),
            friend('shadow', 120, 'idle', 1, { brow: true })
          ],
          lines: [
            { who: 'sonic', text: ['איזה יום מושלם לריצה!', 'מי רוצה מרוץ עד הגבעה הירוקה?'] },
            { who: 'tails', text: ['אני בפנים!', 'אבל אתה תמיד מנצח, סוניק...'] },
            { who: 'knuckles', text: ['הפעם אני אנצח אותך.', 'תתכונן להפסיד, קיפוד!'] },
            { who: 'amy', text: ['סוניק! חכה לי!'] }
          ]
        },
        {
          bg: 'greenhill', camX: 0, dark: 0.45, shakeAt: 0.2,
          actors: [
            friend('sonic', 300, 'idle', 1, { scale: 1.3, look: 1 }),
            friend('tails', 420, 'idle', 1),
            friend('knuckles', 530, 'idle', 1),
            friend('amy', 640, 'idle', 1),
            friend('cream', 740, 'idle', 1),
            friend('silver', 200, 'idle', 1),
            friend('shadow', 120, 'idle', 1, { brow: true })
          ],
          eggmobile: { x: 1150, y: 190, facing: -1, move: { x: 700, y: 200, dur: 2.4 } },
          lines: [
            { who: '', text: ['פתאום השמיים החשיכו...'] },
            { who: 'eggman', text: ['הו הו הו! שלום שלום, חבורה קטנה ומעצבנת!'] },
            { who: 'sonic', text: ['אגמן! מה אתה רוצה הפעם?'] },
            { who: 'eggman', text: ['רק דבר קטנטן...', 'את כל החברים שלך!'] }
          ]
        },
        {
          bg: 'greenhill', camX: 0, dark: 0.55, flashAt: 0.05, shakeAt: 0.05,
          actors: [
            friend('sonic', 300, 'idle', 1, { scale: 1.3 }),
            friend('tails', 420, 'fall', 1, { fade: { from: 1, to: 0, delay: 0.6, dur: 0.9 } }),
            friend('knuckles', 530, 'fall', 1, { fade: { from: 1, to: 0, delay: 0.9, dur: 0.9 } }),
            friend('amy', 640, 'fall', 1, { fade: { from: 1, to: 0, delay: 1.2, dur: 0.9 } }),
            friend('cream', 740, 'fall', 1, { fade: { from: 1, to: 0, delay: 1.5, dur: 0.9 } }),
            friend('silver', 200, 'fall', 1, { fade: { from: 1, to: 0, delay: 1.8, dur: 0.9 } }),
            friend('shadow', 120, 'fall', 1, { fade: { from: 1, to: 0, delay: 2.1, dur: 0.9 } })
          ],
          portals: [
            { x: 420, y: 330, scale: 0.8 }, { x: 530, y: 330, scale: 0.8 },
            { x: 640, y: 330, scale: 0.8 }, { x: 740, y: 330, scale: 0.8 },
            { x: 200, y: 330, scale: 0.8 }, { x: 120, y: 330, scale: 0.8 }
          ],
          eggmobile: { x: 700, y: 200, facing: -1, angry: true },
          sfxAt: [{ t: 0.1, name: 'portal' }],
          lines: [
            { who: 'eggman', text: ['שערים! שערים לכל מקום!'] },
            { who: '', text: ['שער סגול נפתח מתחת לכל אחד מהחברים', 'ובלע אותם אחד אחד!'] },
            { who: 'eggman', text: ['שלחתי כל אחד מהם לעולם אחר!', 'לעולם לא תמצא את כולם!'] },
            { who: 'sonic', text: ['תחזיר אותם! מיד!'] }
          ]
        },
        {
          bg: 'greenhill', camX: 0, dark: 0.3,
          actors: [friend('sonic', 300, 'idle', 1, { scale: 1.3, brow: true })],
          eggmobile: { x: 700, y: 200, facing: -1, angry: true, move: { x: 1250, y: 150, dur: 2.6, delay: 1.2 } },
          lines: [
            { who: 'eggman', text: ['קודם כל תפוס אותי —', 'אם אתה באמת כזה מהיר!'] },
            { who: 'sonic', text: ['אני הכי מהיר בעולם.', 'מתחילים!'] }
          ]
        }
      ]
    },

    /* ============ אחרי פרק 1 ============ */
    afterRun: {
      music: 'chase',
      beats: [
        {
          bg: 'greenhill', camX: 0, dark: 0.2,
          actors: [friend('sonic', 260, 'run', 1, { scale: 1.3 })],
          eggmobile: { x: 720, y: 200, facing: -1, angry: true },
          portals: [{ x: 860, y: 280, scale: 1.1 }],
          lines: [
            { who: 'eggman', text: ['אתה מהיר... אבל לא מספיק!'] },
            { who: 'eggman', text: ['ברוך הבא למפעל שלי!', 'תראה אם תצליח לצאת ממנו!'] },
            { who: 'sonic', text: ['אני ממש מאחוריך, ביצה מעופפת!'] }
          ]
        }
      ]
    },

    /* ============ אחרי פרק 2 ============ */
    afterZone: {
      music: 'chase',
      beats: [
        {
          bg: 'factory', camX: 0,
          actors: [friend('sonic', 300, 'idle', 1, { scale: 1.3, brow: true })],
          eggmobile: { x: 760, y: 190, facing: -1, angry: true },
          lines: [
            { who: 'eggman', text: ['לא רע בכלל, קיפוד.'] },
            { who: 'eggman', text: ['אבל בלי שלושת מפתחות העולמות', 'לא תגיע לאף אחד מהחברים שלך!'] },
            { who: 'eggman', text: ['רובוטי המרוץ שלי לקחו אותם.', 'תנסה לתפוס אותם — הם מהירים ממך!'] },
            { who: 'sonic', text: ['מרוץ? זה הדבר האהוב עליי!'] }
          ]
        }
      ]
    },

    /* ============ אחרי פרק 3 ============ */
    afterRace: {
      music: 'victory',
      beats: [
        {
          bg: 'skyzone', camX: 0,
          actors: [friend('sonic', 400, 'idle', 1, { scale: 1.35, armUp: true })],
          portals: [
            { x: 200, y: 300, scale: 0.9, color1: '#3fbf6a', color2: '#c8ff8a' },
            { x: 480, y: 290, scale: 0.9, color1: '#5aa9e6', color2: '#dff4ff' },
            { x: 760, y: 300, scale: 0.9, color1: '#e85a1f', color2: '#ffd166' }
          ],
          lines: [
            { who: 'sonic', text: ['שלושה מפתחות — שלושה עולמות!'] },
            { who: '', text: ['היער, הקרח והאש.', 'בכל עולם מחכים שני חברים.'] },
            { who: 'sonic', text: ['אני בא, חברים. תחזיקו מעמד!'] }
          ]
        }
      ]
    },

    /* ============ לפני הבוס ============ */
    beforeBoss: {
      music: 'boss',
      beats: [
        {
          bg: 'space', camX: 0, dark: 0.15,
          actors: [
            friend('sonic', 250, 'idle', 1, { scale: 1.3 }),
            friend('tails', 350, 'idle', 1),
            friend('knuckles', 440, 'idle', 1, { brow: true }),
            friend('amy', 530, 'idle', 1),
            friend('cream', 610, 'idle', 1),
            friend('silver', 690, 'idle', 1),
            friend('shadow', 770, 'idle', 1, { brow: true })
          ],
          eggmobile: { x: 1150, y: 180, facing: -1, angry: true, move: { x: 720, y: 190, dur: 2.2 } },
          lines: [
            { who: 'tails', text: ['סוניק! הצלת את כולנו!'] },
            { who: 'eggman', text: ['לא! זה בלתי אפשרי!'] },
            { who: 'eggman', text: ['אז אני אטפל בכם בעצמי —', 'עם המכונה הכי גדולה שבניתי!'] },
            { who: 'sonic', text: ['חברים, תעמדו מאחוריי.'] },
            { who: 'shadow', text: ['לא. הפעם אנחנו איתך.'] },
            { who: 'sonic', text: ['אז בואו נסיים את זה!'] }
          ]
        }
      ]
    },

    /* ============ סוף טוב ============ */
    ending: {
      music: 'victory',
      beats: [
        {
          bg: 'greenhill', camX: 0,
          actors: [
            friend('sonic', 460, 'idle', 1, { scale: 1.4, armUp: true }),
            friend('tails', 350, 'idle', 1),
            friend('knuckles', 250, 'idle', 1),
            friend('amy', 570, 'idle', -1, { hammer: true }),
            friend('cream', 660, 'idle', -1),
            friend('silver', 160, 'idle', 1),
            friend('shadow', 760, 'idle', -1, { brow: true })
          ],
          lines: [
            { who: 'tails', text: ['כולנו בבית!'] },
            { who: 'amy', text: ['סוניק, אתה הגיבור הכי טוב בעולם!'] },
            { who: 'knuckles', text: ['בסדר, בסדר. עשית עבודה טובה.'] },
            { who: 'sonic', text: ['חברים תמיד עוזרים אחד לשני.'] },
            { who: 'sonic', text: ['ועכשיו... מי רוצה מרוץ עד הגבעה?'] },
            { who: '', text: ['🏆  סיימת את המשחק!  🏆', 'תודה ששיחקת!'] }
          ]
        }
      ]
    }
  };

  /* מה כל חבר אומר כשמצילים אותו */
  G.RESCUE_LINES = {
    tails: ['סוניק! ידעתי שתבוא בשבילי!'],
    knuckles: ['לקח לך מספיק זמן, קיפוד. תודה.'],
    amy: ['סוניק! חיבוק ענק!'],
    cream: ['תודה רבה רבה! פחדתי כל כך.'],
    silver: ['עבודה יפה. עכשיו נעצור את אגמן ביחד.'],
    shadow: ['לא הייתי צריך עזרה... אבל תודה.']
  };
})(window.G);
