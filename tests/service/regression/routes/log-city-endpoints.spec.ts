import { test, expect } from '@playwright/test';

test.describe('@ftl @routes', () => {
  test('Москва → Рубцовск, 1.5 т — правильный payload в /ftl/rfq', async ({ page }) => {
    await page.goto('https://ot.do/ftl');

    const fromButton = page.getByRole('button', { name: /Откуда/i });
    const toButton   = page.getByRole('button', { name: /Куда/i });
    const paramsBtn  = page.getByRole('button', { name: /Параметры/i });

    // заполняем маршрут
    await fromButton.click();
    await page.locator('input[type="text"]').first().fill('Москва');
    await page.getByText('Москва').first().click();

    await toButton.click();
    await page.locator('input[type="text"]').first().fill('Рубцовск');
    await page.getByText('Рубцовск').first().click();

    // параметры: 1.5 т +, например, Тент
    await paramsBtn.click();
    await page.getByRole('button', { name: /1[,\.]5 т/i }).click(); 
    await page.getByRole('button', { name: /Тент/i }).click();

    const searchButton = page.getByRole('button', { name: /Найти|Рассчитать/i });

    // ловим именно POST /ftl/rfq
    const [rfqReq] = await Promise.all([
      page.waitForRequest((req) =>
        req.url().includes('/ftl/rfq') && req.method() === 'POST'
      ),
      searchButton.click(),
    ]);

    const rawBody = rfqReq.postData() || '{}';
    const body = JSON.parse(rawBody);

    console.log('RFQ body:', JSON.stringify(body, null, 2)); // один раз глянешь в логе

    // дальше уже подгоняешь под реальную схему
    // ниже — пример, как это может выглядеть
    expect(body).toMatchObject({
      // псевдо-поле, ты подставишь свои реальные ключи
      // from: expect.objectContaining({ city: expect.stringContaining('Москва') }),
      // to:   expect.objectContaining({ city: expect.stringContaining('Рубцовск') }),
    });

    // проверяем тоннаж — ЗДЕСЬ тебе нужно будет подставить правильное поле!
    // Иногда это weight_kg: 1500 или capacityTons: 1.5 и т.п.
    const capacity =
      body.capacityTons ??
      body.weight_tons ??
      body.weightTons ??
      (body.weight_kg ? body.weight_kg / 1000 : undefined);

    expect(capacity, 'ожидаю тоннаж 1.5 т').toBe(1.5);
  });
});
