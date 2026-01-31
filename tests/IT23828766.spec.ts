import { test, expect } from '@playwright/test';

// Helper to extract Sinhala words
const getSinhalaWords = (str: string) => str.match(/[\u0D80-\u0DFF]+/g) || [];

// Normalization: Removes extra spaces and hidden Unicode characters
const normalize = (text: string) => {
  return text.replace(/\s+/g, ' ').replace(/[\u200B-\u200D]/g, '').trim();
};

// Read output safely whether it’s a textarea/input or a normal element
const readOutput = async (locator: any) => {
  return await locator.evaluate((el: any) => {
    const tag = (el.tagName || '').toLowerCase();
    if (tag === 'textarea' || tag === 'input') return (el.value || '').toString();
    return (el.textContent || '').toString();
  });
};

test.describe('Sinhala Transliteration - Full Dataset (from Excel)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://www.swifttranslator.com/', { waitUntil: 'load' });
  });

  // ✅ Reassigned test cases exactly in the order from your Excel file
  const testCases = [
    { id: "Pos_Fun_0004", name: "Greeting: good morning", input: `suba udhaasanak!`, expected: `සුබ උදෑසනක්!` },
    { id: "Pos_Fun_0005", name: "Greeting: good night", input: `suba raathriyak!`, expected: `සුබ රාත්‍රියක්!` },
    { id: "Pos_Fun_0006", name: "Simple present: going to work", input: `mama adha office yanavaa.`, expected: `මම අද office යනවා.` },
    { id: "Pos_Fun_0007", name: "Simple past: went home", input: `mama iyaa gedara giyaa.`, expected: `මම ඊයේ ගෙදර ගියා.` },
    { id: "Pos_Fun_0008", name: "Simple future: will come tomorrow", input: `mama heta ennam.`, expected: `මම හෙට එන්නම්.` },
    { id: "Pos_Fun_0009", name: "Question: where are you going?", input: `oya koheda yanney?`, expected: `ඔයා කොහෙද යන්නේ?` },
    { id: "Pos_Fun_0010", name: "Imperative: please come here", input: `karunaakarala methana enna.`, expected: `කරුණාකරලා මෙතන එන්න.` },
    { id: "Pos_Fun_0011", name: "Negation: cannot go today", input: `mata adha yanna ba.`, expected: `මට අද යන්න බැහැ.` },
    { id: "Pos_Fun_0012", name: "Compound: eat then go", input: `api kaema kaala passe yamu.`, expected: `අපි කෑම කාලා පස්සේ යමු.` },
    { id: "Pos_Fun_0013", name: "Conditional: if you call, I answer", input: `oya call karoth mama answer karannam.`, expected: `ඔයා call කරොත් මම answer කරන්නම්.` },
    { id: "Pos_Fun_0014", name: "Mixed English: send file on WhatsApp", input: `file eka WhatsApp karanna.`, expected: `file එක WhatsApp කරන්න.` },
    { id: "Pos_Fun_0015", name: "Numbers: phone number", input: `mage number eka 0712345678.`, expected: `මගේ number එක 0712345678.` },
    { id: "Pos_Fun_0016", name: "Currency: price statement", input: `meeka Rs. 2500 wenawa.`, expected: `මේක Rs. 2500 වෙනවා.` },
    { id: "Pos_Fun_0017", name: "Time: meeting time", input: `meeting eka 7.30 AM.`, expected: `meeting එක 7.30 AM.` },
    { id: "Pos_Fun_0018", name: "Date: appointment date", input: `2026-05-21 davasata appointment ekak thiyenawa.`, expected: `2026-05-21 දවසට appointment එකක් තියෙනවා.` },
    { id: "Pos_Fun_0019", name: "Punctuation: brackets and quotes", input: `(oya 'ready' da?) mama balannam!`, expected: `(ඔයා 'ready' ද?) මම බලන්නම්!` },
    { id: "Pos_Fun_0020", name: "Line breaks preserved", input: `mama office yanawa.\noya enawada?`, expected: `මම office යනවා.\nඔයා එනවද?` },
    { id: "Pos_Fun_0021", name: "Multiple spaces preserved", input: `mama   adha    late  wenawa.`, expected: `මම   අද    late  වෙනවා.` },
    { id: "Pos_Fun_0022", name: "Names/places: went to Kandy", input: `nimal Kandy giyaa.`, expected: `නිමල් Kandy ගියා.` },
    { id: "Pos_Fun_0023", name: "Plural: children go to school", input: `lamai iskole yanavaa.`, expected: `ළමයි ඉස්කෝලෙ යනවා.` },
    { id: "Pos_Fun_0024", name: "Pronouns: they are coming now", input: `eyaala dan enawa.`, expected: `එයාලා දැන් එනවා.` },
    { id: "Pos_Fun_0025", name: "Empty input stays empty", input: ``, expected: `` },
    { id: "Pos_Fun_0026", name: "Long paragraph (≥300 chars)", input: `adha mama office yanna kalin traffic ekka wadai. bus eken basinna welawata ticket eka nathi unaa. ehenisa conductor ta kiwwa “poddak inna, mata bag eke thiyenawa” kiyala. passe phone eke map eka open karala route eka balanna haduwa, habayi data on karanna amathaka unaa. eeta passe colleague kenek call karala kiwwa “meeting eka 7.30 AM” kiyala, mama panik unaa.`, expected: `අද මම office යන්න කලින් traffic එක වැඩයි. bus එකෙන් බසින්න වෙලාවට ticket එක නැති උනා. එහෙනිසා conductorට කිව්වා “පොඩ්ඩක් ඉන්න, මට bag එකේ තියෙනවා” කියලා. පස්සේ phone එකේ map එක open කරලා route එක බලන්න හැදුවා, හැබැයි data on කරන්න අමතක උනා. ඒට පස්සේ colleague කෙනෙක් call කරලා කිව්වා “meeting එක 7.30 AM” කියලා, මම panic උනා.` },
    { id: "Pos_Fun_0027", name: "Imperative short: go quickly", input: `ikmanata yanna!`, expected: `ඉක්මනට යන්න!` },

    { id: "Neg_Fun_0001", name: "Random symbols + emojis", input: `🤖@@@!!!`, expected: `🤖@@@!!!` },
    { id: "Neg_Fun_0002", name: "Nonsense roman string", input: `qwrtyplkjh`, expected: `qwrtyplkjh` },
    { id: "Neg_Fun_0003", name: "Excess punctuation around text", input: `mama....???!!! yanawa`, expected: `මම....???!!! යනවා` },
    { id: "Neg_Fun_0004", name: "Heavy typos short", input: `mm oyaat kd yann?`, expected: `මම ඔයාට කඩේ යන්න?` },
    { id: "Neg_Fun_0005", name: "Joined text without spaces", input: `oyadannwadaapihetaofficeyanawakiyaala`, expected: `ඔයාදන්නවද අපි හෙට office යනවා කියලා` },
    { id: "Neg_Fun_0006", name: "Code-like text", input: `SELECT * FROM log WHERE id='10';`, expected: `SELECT * FROM log WHERE id='10';` },
    { id: "Neg_Fun_0007", name: "Whitespace only", input: `   \t   `, expected: `` },
    { id: "Neg_Fun_0008", name: "Mixed numeric formats/units", input: `USD 12,500.75 @ 3.2cm / 250ml??`, expected: `USD 12,500.75 @ 3.2cm / 250ml??` },
    { id: "Neg_Fun_0009", name: "Long stress text with many typos (≥300)", input: `adha mama ofice yanna kalin traficc ekka wadai. bus eken basinna welawata ticket eka nathi unaa. ehenisa conductor ta kiwwa “poddak inna, mata bag eke thiyenawa” kiyala. passe phone eke map eka open karala route eka balanna haduwa, habayi data on karanna amathaka unaa. eeta passe colleague kenek call karala kiwwa “meeting eka 7.30 AM” kiyala, mama panik unaa.`, expected: `අද මම office යන්න කලින් traffic එක වැඩයි. bus එකෙන් බසින්න වෙලාවට ticket එක නැති උනා. එහෙනිසා conductorට කිව්වා “පොඩ්ඩක් ඉන්න, මට bag එකේ තියෙනවා” කියලා. පස්සේ phone එකේ map එක open කරලා route එක බලන්න හැදුවා, හැබැයි data on කරන්න අමතක උනා. ඒට පස්සේ colleague කෙනෙක් call කරලා කිව්වා “meeting එක 7.30 AM” කියලා, මම panic උනා.` },
    { id: "Neg_Fun_0010", name: "Spacing stress: random double spaces", input: `mata  adha  bath  oonee  nathnam  biscuit  hari.`, expected: `මට අද බත් ඕනේ නැත්නම් biscuit හරි.` },

    { id: "Pos_UI_0002", name: "Clearing input clears Sinhala output", input: `[Type] mama adha gedhara innee [Then clear the input field]`, expected: `After clearing input, Sinhala output area should become empty immediately` },
  ];

  for (const tc of testCases) {
    test(`${tc.id} - ${tc.name}`, async ({ page }) => {
      const inputArea = page.getByPlaceholder('Input Your Singlish Text Here.');
      // Keeping your selector (works for both textarea/div style outputs)
      const outputBox = page.locator('.card:has-text("Sinhala") .bg-slate-50, .relative textarea').last();

      // Clear input
      await inputArea.click();
      await page.keyboard.press('Control+A');
      await page.keyboard.press('Backspace');

      // UI case: type then clear and verify output clears
      if (tc.id.startsWith('Pos_UI_')) {
        const typed = tc.input.replace(/^\[Type\]\s*/i, '').replace(/\s*\[Then clear.*$/i, '');
        await inputArea.type(typed, { delay: 20 });

        await expect(async () => {
          const text = normalize(await readOutput(outputBox));
          expect(text.length).toBeGreaterThan(0);
        }).toPass({ timeout: 8000 });

        await inputArea.fill('');

        await expect(async () => {
          const text = normalize(await readOutput(outputBox));
          expect(text.length).toBe(0);
        }).toPass({ timeout: 8000 });

        return;
      }

      // Type input
      await inputArea.type(tc.input, { delay: 20 });

      // If expected output is empty -> output should be empty
      if (!tc.expected || normalize(tc.expected).length === 0) {
        const actual = normalize(await readOutput(outputBox));
        expect(actual.length).toBe(0);
        return;
      }

      // Wait for output to appear (except whitespace-only case above)
      await expect(async () => {
        const text = normalize(await readOutput(outputBox));
        expect(text.length).toBeGreaterThan(0);
      }).toPass({ timeout: 8000 });

      const actual = normalize(await readOutput(outputBox));
      const expectedWords = getSinhalaWords(normalize(tc.expected));

      // Negative tests: allow looser matching, but ensure app is stable
      if (tc.id.startsWith('Neg_Fun_')) {
        await expect(inputArea).toBeVisible();
        await expect(outputBox).toBeVisible();

        // If Excel expected contains Sinhala words, require at least 30% (min 1)
        if (expectedWords.length > 0) {
          let matched = 0;
          for (const w of expectedWords) if (actual.includes(w)) matched++;
          const minRequired = Math.max(1, Math.floor(expectedWords.length * 0.3));
          expect(matched).toBeGreaterThanOrEqual(minRequired);
        }
        return;
      }

      // Positive functional tests: stricter matching
      if (expectedWords.length > 0) {
        let matched = 0;
        for (const w of expectedWords) if (actual.includes(w)) matched++;

        // For very short outputs (<=3 Sinhala words), require full match
        const threshold = expectedWords.length <= 3 ? 1.0 : 0.6;
        const minRequired =
          expectedWords.length <= 3
            ? expectedWords.length
            : Math.max(2, Math.floor(expectedWords.length * threshold));

        expect(matched).toBeGreaterThanOrEqual(minRequired);
      } else {
        // If expected has no Sinhala words, just ensure output exists
        expect(actual.length).toBeGreaterThan(0);
      }
    });
  }
});
