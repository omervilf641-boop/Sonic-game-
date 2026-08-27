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
    },

    /* ============================================================
       המשך המשחק — בהשראת עלילת סוניק פריים
       ============================================================ */

    /* ---- הפריזמה מתנפצת ---- */
    prismIntro: {
      music: 'boss',
      beats: [
        {
          bg: 'greenhill', camX: 0,
          actors: [
            friend('sonic', 260, 'idle', 1, { scale: 1.3 }),
            friend('tails', 160, 'idle', 1),
            friend('shadow', 80, 'idle', 1, { brow: true })
          ],
          prism: { x: 700, y: 300, scale: 0.9 },
          eggmobile: { x: 860, y: 170, facing: -1, angry: true },
          lines: [
            { who: 'eggman', text: ['הו הו הו! הפעם בניתי משהו מיוחד באמת —', 'פְּריזמת הפרדוקס!'] },
            { who: 'eggman', text: ['עם הכוח שלה אשנה את המציאות עצמה', 'ואבנה עולם שכולו שלי!'] },
            { who: 'sonic', text: ['לא היום, ביצה מעופפת!'] },
            { who: 'shadow', text: ['סוניק, עצור! אל תיגע בה!', 'היא מחזיקה את כל העולם ביחד!'] }
          ]
        },
        {
          bg: 'greenhill', camX: 0, flashAt: 1.1, shakeAt: 1.0,
          actors: [friend('sonic', 470, 'roll', 1, { scale: 1.3 })],
          prism: { x: 700, y: 300, scale: 0.9, breakAt: 1.0 },
          eggmobile: { x: 860, y: 170, facing: -1, angry: true },
          sfxAt: [{ t: 1.05, name: 'break' }, { t: 1.2, name: 'portal' }],
          lines: [
            { who: 'sonic', text: ['מאוחר מדי!'] },
            { who: '', text: ['סוניק פגע בפריזמה...', 'והעולם התנפץ לרסיסים.'] }
          ]
        }
      ]
    },

    /* ---- הריק ---- */
    theVoid: {
      music: 'calm',
      beats: [
        {
          bg: 'space', camX: 0, dark: 0.35,
          actors: [
            friend('sonic', 380, 'idle', 1, { scale: 1.3, smile: 'sad', look: -0.6 }),
            friend('shadow', 640, 'idle', -1, { brow: true, fade: { from: 0, to: 1, delay: 1.4, dur: 1.2 } })
          ],
          shards: [{ x: 200, y: 200 }, { x: 760, y: 160 }, { x: 520, y: 120 }],
          lines: [
            { who: 'sonic', text: ['איפה... איפה כולם?'] },
            { who: 'shadow', text: ['שברת את הפריזמה, סוניק.', 'שברת את העולם.'] },
            { who: 'shadow', text: ['היקום התפצל לשברי־מרחב —', 'עולמות מקבילים, ובכל אחד רסיס אחד.'] },
            { who: 'shadow', text: ['בכל עולם תפגוש מישהו שאתה מכיר.', 'אבל הוא לא יזכור אותך.'] },
            { who: 'sonic', text: ['אז אאסוף את כל הרסיסים', 'ואחזיר הכל בדיוק כמו שהיה.'] },
            { who: 'sonic', text: ['מאיפה מתחילים?'] }
          ]
        }
      ]
    },

    /* ---- ניין ---- */
    meetNine: {
      music: 'zone',
      beats: [
        {
          bg: 'newyoke', camX: 0, dark: 0.12,
          actors: [
            friend('sonic', 300, 'idle', 1, { scale: 1.3 }),
            friend('nine', 640, 'idle', -1, { brow: true })
          ],
          shards: [{ x: 780, y: 200 }],
          lines: [
            { who: 'nine', text: ['אני לא מכיר אותך, קיפוד.', 'תתרחק מהרסיס שלי.'] },
            { who: 'sonic', text: ['טיילס? זה אתה?', 'מה קרה לזנבות שלך?'] },
            { who: 'nine', text: ['אני לא טיילס. קוראים לי ניין.', 'ואני לא צריך חברים.'] },
            { who: 'sonic', text: ['אולי אתה לא צריך אותי.', 'אבל אני כן צריך אותך.'] },
            { who: 'nine', text: ['...קח את הרסיס.'] },
            { who: 'nine', text: ['ואני בא איתך. רק כדי לוודא', 'שאתה לא הורס עוד משהו.'] }
          ]
        }
      ]
    },

    /* ---- דרד ---- */
    meetDread: {
      music: 'race',
      beats: [
        {
          bg: 'noplace', camX: 0,
          actors: [
            friend('sonic', 300, 'idle', 1, { scale: 1.3 }),
            friend('dread', 660, 'idle', -1, { brow: true }),
            friend('nine', 180, 'idle', 1)
          ],
          shards: [{ x: 800, y: 190 }],
          lines: [
            { who: 'dread', text: ['מי מעז לעלות על הספינה שלי?!'] },
            { who: 'sonic', text: ['נאקלס?! אתה... פיראט?'] },
            { who: 'dread', text: ['קפטן דְּרֶד, ותתייחס בכבוד!', 'והרסיס הזה שלי.'] },
            { who: 'sonic', text: ['אז בוא נתחרה עליו.', 'מנצח לוקח.'] },
            { who: 'dread', text: ['חחח! אהבתי אותך, קיפוד.', 'הפסדתי בהוגנות — קח.'] },
            { who: 'nine', text: ['הוא באמת בא איתנו?'] },
            { who: 'dread', text: ['ספינה בלי הרפתקה זו רק סירה.'] }
          ]
        }
      ]
    },

    /* ---- ת'ורן ---- */
    meetThorn: {
      music: 'calm',
      beats: [
        {
          bg: 'boscage', camX: 0,
          actors: [
            friend('sonic', 300, 'idle', 1, { scale: 1.3 }),
            friend('thorn', 660, 'idle', -1, { hammer: true }),
            friend('nine', 170, 'idle', 1),
            friend('dread', 90, 'idle', 1, { brow: true })
          ],
          shards: [{ x: 800, y: 200 }],
          lines: [
            { who: 'thorn', text: ['היער הזה שלי.', 'מה אתם מחפשים כאן?'] },
            { who: 'sonic', text: ['איימי? את... ירוקה.'] },
            { who: 'thorn', text: ['ת׳וֹרְן רוֹז.', 'ואני שומרת על הרסיס.'] },
            { who: 'sonic', text: ['העולם מתפרק, ת׳ורן.', 'בלי הרסיס לא יישאר יער בכלל.'] },
            { who: 'thorn', text: ['...אז קחו אותו.'] },
            { who: 'thorn', text: ['ואני באה. מישהו צריך לשמור', 'גם על העולמות האחרים.'] }
          ]
        }
      ]
    },

    /* ---- מועצת הכאוס ---- */
    councilAssemble: {
      music: 'boss',
      beats: [
        {
          bg: 'newyoke', camX: 0, dark: 0.2, shakeAt: 0.6,
          actors: [
            friend('sonic', 250, 'idle', 1, { scale: 1.3, brow: true }),
            friend('nine', 160, 'idle', 1),
            friend('dread', 90, 'idle', 1, { brow: true }),
            friend('thorn', 330, 'idle', 1, { hammer: true })
          ],
          council: true,
          lines: [
            { who: 'eggman', text: ['הו הו הו!'] },
            { who: 'eggman', text: ['הי הי הי!'] },
            { who: 'eggman', text: ['הא הא הא!'] },
            { who: 'sonic', text: ['רגע... יש שלושה מכם?'] },
            { who: 'eggman', text: ['בכל שבר־מרחב יש אגמן משלו, קיפוד.', 'ועכשיו כולנו כאן ביחד!'] },
            { who: 'eggman', text: ['תנו לנו את הרסיסים', 'ואולי נשאיר לכם עולם קטן.'] },
            { who: 'nine', text: ['סוניק. הרסיסים אצלנו.'] },
            { who: 'thorn', text: ['ואנחנו לא לבד יותר.'] },
            { who: 'sonic', text: ['שמעתם אותם. בואו נסיים את זה!'] }
          ]
        }
      ]
    },

    /* ---- הפריזמה מתאחה ---- */
    restore: {
      music: 'victory',
      beats: [
        {
          bg: 'space', camX: 0, dark: 0.2,
          actors: [
            friend('sonic', 420, 'idle', 1, { scale: 1.3, armUp: true }),
            friend('nine', 300, 'idle', 1),
            friend('dread', 200, 'idle', 1),
            friend('thorn', 560, 'idle', -1, { hammer: true })
          ],
          prism: { x: 660, y: 250, scale: 0.75, healFrom: 1 },
          shards: [{ x: 380, y: 170 }, { x: 520, y: 140 }, { x: 620, y: 120 }],
          sfxAt: [{ t: 0.4, name: 'medal' }],
          lines: [
            { who: '', text: ['שלושת הרסיסים חזרו למקומם...'] },
            { who: 'nine', text: ['היא מתאחה. אתה באמת עשית את זה.'] },
            { who: 'sonic', text: ['אנחנו עשינו את זה.'] },
            { who: 'dread', text: ['הייתה זו הרפתקה ראויה, קיפוד.'] },
            { who: 'thorn', text: ['כל עולם חוזר למקום שלו.', 'גם אנחנו.'] },
            { who: 'sonic', text: ['רגע — אני עוד אראה אתכם?'] },
            { who: 'nine', text: ['אנחנו חלק ממך, סוניק.', 'תמיד היינו.'] },
            { who: '', text: ['🏆  העולם חזר לעצמו  🏆', 'סיימת את ההרפתקה השנייה!'] }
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
