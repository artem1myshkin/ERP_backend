import { mainDataSource } from '../../database/main-data-source';
import { STOEntity } from '../../database/entities/STO.entity';
import { logError } from '../../common/logging/app-logger';

interface OrderDetail {
  part: string;
  removalInstallation: string;
  repairWork: string | number;
  repairMaterials: string | number;
  paintWork: string | number;
  paintCost: string | number;
  paintMaterials: string | number;
  total: string | number;
}

interface OutfitDetail {
  part?: string;
  type_of_work?: string;
  repair?: number;
  su?: number;
  rs?: number;
  painting_and_polishing?: number;
}

interface OutfitPrices {
  repair?: string | number;
  su?: string | number;
  rs?: string | number;
  painting_and_polishing?: string | number;
}

interface OutfitEmployee {
  name?: string;
  salary?: string | number;
}

class Order {
  async act(
    sto_id: number, car: string, car_owner: string, car_owner_contact: string,
    work_performed: string, cost_of_work_and_spare_parts: string | number,
    cost_of_spare_parts_from_the_customer: string | number,
    an_advance_payment_has_been_made: string | number,
  ): Promise<string> {
    try {
      const sto = (await mainDataSource.getRepository(STOEntity).findOneBy({ id: sto_id }))!;
      const { INN: inn, OGRNIP: ogrnip, post_index, address, name, contacts, website } = sto;

      return `
        <!DOCTYPE html>
        <html lang="ru">
        <head>
            <title>РђРєС‚ РїСЂРёС‘РјР° РїРµСЂРµРґР°С‡Рё</title>
            <meta charset="UTF-8">
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.5; margin: 20px; padding: 0; }
                h1, h2, h3 { text-align: center; }
                .container { max-width: 800px; margin: auto; border: 1px solid #ccc; padding: 20px; border-radius: 8px; background-color: #f9f9f9; }
                .highlight { background-color: #f0f0f0; font-weight: bold; padding: 8px; margin: 5px 0; }
                .note { text-align: justify; margin: 5px 0; }
                .footer { margin-top: 20px; text-align: center; }
                .details { margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header centered">
                    <h1>РРџ ${name}</h1>
                    <p>РРќРќ ${inn} | РћР“Р РќРРџ ${ogrnip}</p>
                    <p>${post_index} ${address}</p>
                </div>
                <div class="centered">
                    <h2>РђРІС‚РѕС†РµРЅС‚СЂ ${name}</h2>
                    <p>РўРµР». ${contacts}</p>
                    <p><u><a>${website}</a></u></p>
                </div>
                <div class="details highlight">
                    <h3>Р”РѕРіРѕРІРѕСЂ - Р°РєС‚ РїСЂРёС‘РјР°-РїРµСЂРµРґР°С‡Рё</h3>
                    <p class="highlight" style="text-align: right;">${new Date().toLocaleDateString('ru-RU')}</p>
                </div>
                <div class="details">
                    <p class="highlight"><i>Р’Р»Р°РґРµР»РµС† РўРЎ</i> вЂ” ${car} вЂ” ${car_owner} вЂ” ${car_owner_contact}</p>
                    <p class="note">СЏРІР»СЏСЋС‰РёР№СЃСЏ Р—Р°РєР°Р·С‡РёРєРѕРј, СЃРґР°С‘С‚ Р°РІС‚РѕРјРѕР±РёР»СЊ РІ СЂРµРјРѕРЅС‚, Р° РРџ ${name}, СЏРІР»СЏСЋС‰РёР№СЃСЏ РСЃРїРѕР»РЅРёС‚РµР»РµРј, РїСЂРёРЅРёРјР°РµС‚ Р°РІС‚РѕРјРѕР±РёР»СЊ РІ СЂРµРјРѕРЅС‚ Рё РѕР±СЏР·СѓРµС‚СЃСЏ РїСЂРѕРІРµСЃС‚Рё СЂРµРјРѕРЅС‚РЅС‹Рµ СЂР°Р±РѕС‚С‹ СЃРѕРіР»Р°СЃРЅРѕ Р°РєС‚Р°.</p>
                    <p class="note">РђРІС‚РѕСЃРµСЂРІРёСЃ РЅРµСЃРµС‚ РѕС‚РІРµС‚СЃС‚РІРµРЅРЅРѕСЃС‚СЊ С‚РѕР»СЊРєРѕ Р·Р° РѕРїР»Р°С‡РµРЅРЅС‹Рµ РІ РЅР°СЃС‚РѕСЏС‰РµРј Р·Р°РєР°Р·-РЅР°СЂСЏРґРµ СЂР°Р±РѕС‚С‹.</p>
                    <p class="note">Р—Р° С…СЂР°РЅРµРЅРёРµ Р°РІС‚РѕРјРѕР±РёР»СЏ РїРѕСЃР»Рµ РѕРєРѕРЅС‡Р°РЅРёСЏ СЂРµРјРѕРЅС‚Р° Рё РїРѕСЃР»Рµ РјРѕРјРµРЅС‚Р° РѕРїРѕРІРµС‰РµРЅРёСЏ Р—Р°РєР°Р·С‡РёРєР° РІР·РёРјР°РµС‚СЃСЏ РѕРїР»Р°С‚Р° РІ СЂР°Р·РјРµСЂРµ 100 (СЃС‚Рѕ) СЂСѓР±Р»РµР№ РІ СЃСѓС‚РєРё, РЅР°С‡РёРЅР°СЏ СЃРѕ РІС‚РѕСЂС‹С… СЃСѓС‚РѕРє.</p>
                    <p class="note">РђРІС‚РѕСЃРµСЂРІРёСЃ РѕСЃС‚Р°РІР»СЏРµС‚ Р·Р° СЃРѕР±РѕР№ РїСЂР°РІРѕ РЅР° РїСЂРѕРґР»РµРЅРёРµ СЃСЂРѕРєРѕРІ СЂРµРјРѕРЅС‚РЅС‹С… СЂР°Р±РѕС‚, РїСЂРё Р·Р°Р±Р»Р°РіРѕРІСЂРµРјРµРЅРЅРѕРј СѓРІРµРґРѕРјР»РµРЅРёРё Р—Р°РєР°Р·С‡РёРєР°.</p>
                    <p class="note">РџСЂРё РїСЂРёРµРјРєРµ Р°РІС‚РѕРјРѕР±РёР»СЏ РђРІС‚РѕСЃРµСЂРІРёСЃ Рё Р—Р°РєР°Р·С‡РёРє РѕРіРѕРІР°СЂРёРІР°СЋС‚ РїРµСЂРІРѕРЅР°С‡Р°Р»СЊРЅСѓСЋ СЃС‚РѕРёРјРѕСЃС‚СЊ СЂР°Р±РѕС‚ (СЃСѓРјРјСѓ РѕРїР»Р°С‚С‹ СЂР°Р±РѕС‚ В«РЅРµ РјРµРЅРµРµВ»).</p>
                    <p class="note">РџСЂРё СЂР°СЃС‡РµС‚Р°С… РќР”РЎ РЅРµ РЅР°С‡РёСЃР»СЏРµС‚СЃСЏ, РРџ ${name}. РЅРµ СЏРІР»СЏРµС‚СЃСЏ РїР»Р°С‚РµР»СЊС‰РёРєРѕРј РќР”РЎ.</p>
                    <p class="note">Р“Р°СЂР°РЅС‚РёР№РЅС‹Рµ РѕР±СЏР·Р°С‚РµР»СЊСЃС‚РІР° РїСЂРё СЃРѕР±Р»СЋРґРµРЅРёРё РїСЂР°РІРёР» СЌРєСЃРїР»СѓР°С‚Р°С†РёРё Р°РІС‚РѕРјРѕР±РёР»СЏ Рё СЂРµРєРѕРјРµРЅРґР°С†РёР№ Р°РІС‚РѕС†РµРЅС‚СЂР° В«${name}В» РЅР° СЂР°Р±РѕС‚С‹, РІРєР»СЋС‡Р°СЋС‰РёРµ РЅР°РЅРµСЃРµРЅРёРµ Р»Р°РєР° Рё/РёР»Рё РєРµСЂР°РјРёРєРё вЂ” 12 РјРµСЃСЏС†РµРІ.</p>
                    <p class="note">Р’СЃРµ РІРёРґС‹ СЂР°Р±РѕС‚ РїРѕ Р›РљРџ, РЅРµ РІРєР»СЋС‡Р°СЋС‰РёРµ РЅР°РЅРµСЃРµРЅРёРµ Р»Р°РєР° Рё/РёР»Рё РєРµСЂР°РјРёРєРё (РЅР°РїСЂРёРјРµСЂ, С‚РµС…РЅРѕР»РѕРіРёСЏ Dr.ColorChip) СЏРІР»СЏСЋС‚СЃСЏ РєРѕСЃРјРµС‚РёС‡РµСЃРєРёРјРё, РјР°СЃРєРёСЂСѓСЋС‚ РґРµС„РµРєС‚С‹ Рё СЃСѓР±СЉРµРєС‚РёРІРЅРѕ СѓР»СѓС‡С€Р°СЋС‚ РІРЅРµС€РЅРёР№ РІРёРґ Р›РљРџ, РїРѕ РґР°РЅРЅС‹Рј РІРёРґР°Рј СЂР°Р±РѕС‚ РђРІС‚РѕСЃРµСЂРІРёСЃ РіР°СЂР°РЅС‚РёР№РЅС‹С… РѕР±СЏР·Р°С‚РµР»СЊСЃС‚РІ РЅРµ РЅРµСЃРµС‚.</p>
                    <p class="note">Р’С‹РїРѕР»РЅСЏРµРјС‹Рµ СЂР°Р±РѕС‚С‹: ${work_performed}</p>
                    <p class="note">РЎС‚РѕРёРјРѕСЃС‚СЊ СЂР°Р±РѕС‚ Рё Р·Р°РїС‡Р°СЃС‚РµР№: ${cost_of_work_and_spare_parts}</p>
                    <p class="note">РЎС‚РѕРёРјРѕСЃС‚СЊ Р·Р°РїР°СЃРЅС‹С… С‡Р°СЃС‚РµР№, РѕРїР»Р°С‡РёРІР°РµРјС‹С… Р·Р°РєР°Р·С‡РёРєРѕРј (РїР»СЋСЃ Рє С†РµРЅРµ Р·Р° СЂР°Р±РѕС‚С‹): ${cost_of_spare_parts_from_the_customer}</p>
                    <p class="note">Р’РЅРµСЃРµРЅР° РїСЂРµРґРѕРїР»Р°С‚Р° ${an_advance_payment_has_been_made} СЂ.</p>
                    <p class="note">РЎ РѕР±СЉС‘РјРѕРј СЂР°Р±РѕС‚ Рё СЃСѓРјРјРѕР№ РѕРїР»Р°С‚С‹ СЃРѕРіР»Р°СЃРµРЅ. Р—Р°РєР°Р·С‡РёРє РІР»Р°РґРµР»РµС† РўРЎ</p>
                    <p class="note">РђРІС‚РѕРјРѕР±РёР»СЊ РїСЂРёРЅСЏР». РСЃРїРѕР»РЅРёС‚РµР»СЊ (РјР°СЃС‚РµСЂ С†РµС…Р°)</p>
                    <p class="note">РђРІС‚РѕРјРѕР±РёР»СЊ СЃРґР°Р». РСЃРїРѕР»РЅРёС‚РµР»СЊ (РјР°СЃС‚РµСЂ С†РµС…Р°)</p>
                    <p class="note">РђРІС‚РѕРјРѕР±РёР»СЊ РїСЂРёРЅСЏР» Рё РѕСЃРјРѕС‚СЂРµР», РїСЂРµС‚РµРЅР·РёР№ Рє РєР°С‡РµСЃС‚РІСѓ СЂР°Р±РѕС‚ РЅРµ РёРјРµСЋ. Р—Р°РєР°Р·С‡РёРє РІР»Р°РґРµР»РµС† РўРЎ</p>
                </div>
            </div>
        </body>
        </html>
      `;
    } catch (err) {
      logError('OrderDocumentService', 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё Р°РєС‚Р° РїСЂРёС‘РјР°-РїРµСЂРµРґР°С‡Рё:', err);
      throw err;
    }
  }

  async list(
    sto_id: number, car: string, car_owner: string, car_owner_contact: string,
    details: OrderDetail[], details_worker: OrderDetail[], details_length: number,
    total_works: number, total_details: number, total_discount: number,
  ): Promise<string> {
    try {
      const sto = (await mainDataSource.getRepository(STOEntity).findOneBy({ id: sto_id }))!;
      const { INN: inn, OGRNIP: ogrnip, post_index, address, name, contacts, website } = sto;

      let htmlTemplate = `
        <!DOCTYPE html>
        <html lang="ru">
        <head>
            <meta charset="UTF-8">
            <title>Р›РёСЃС‚ РѕСЃРјРѕС‚СЂР°</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.5; margin: 20px; padding: 0; }
                h1, h2, h3 { text-align: center; }
                .container { max-width: 800px; margin: auto; border: 1px solid #ccc; padding: 20px; border-radius: 8px; background-color: #f9f9f9; }
                .highlight { background-color: #f0f0f0; font-weight: bold; padding: 8px; margin: 5px 0; }
                .note { text-align: justify; margin: 5px 0; }
                .details { margin-top: 20px; border-top: 1px solid #ccc; padding-top: 10px; }
                table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                th, td { border: 1px solid #000; padding: 8px; text-align: left; }
                th { background-color: #f0f0f0; }
                .center { text-align: center; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header centered">
                    <h1>РРџ ${name}</h1>
                    <p>РРќРќ ${inn} | РћР“Р РќРРџ ${ogrnip}</p>
                    <p>${post_index} ${address}</p>
                </div>
                <div class="centered">
                    <h2>РђРІС‚РѕС†РµРЅС‚СЂ ${name}</h2>
                    <p>РўРµР». ${contacts}</p>
                    <p><u><a>${website}</a></u></p>
                </div>
                <div class="details highlight">
                    <h3>Р›РёСЃС‚ РѕСЃРјРѕС‚СЂР°</h3>
                    <p class="highlight" style="text-align: right;">${new Date().toLocaleDateString('ru-RU')}</p>
                </div>
                <div class="details">
                    <p class="highlight"><i>Р’Р»Р°РґРµР»РµС† РўРЎ</i> вЂ” ${car} вЂ” ${car_owner} вЂ” ${car_owner_contact}</p>
                </div>
                <div>
                <table>
                    <thead>
                        <tr>
                            <th rowspan="2">в„–</th>
                            <th rowspan="2">Р”РµС‚Р°Р»СЊ</th>
                            <th rowspan="2">РЎРЅСЏС‚РёРµ/РЈСЃС‚Р°РЅРѕРІРєР°/РЎР±РѕСЂРєР°/Р Р°Р·Р±РѕСЂРєР°</th>
                            <th colspan="2">Р РµРјРѕРЅС‚</th>
                            <th colspan="3">РћРєСЂР°СЃРєР°</th>
                            <th rowspan="2">РС‚РѕРіРѕ</th>
                        </tr>
                        <tr>
                            <td>Р Р°Р±РѕС‚Р°</td>
                            <td>РњР°С‚РµСЂРёР°Р»С‹</td>
                            <td>Р Р°Р±РѕС‚Р°</td>
                            <td>РЎС‚РѕРёРјРѕСЃС‚СЊ РєСЂР°СЃРєРё</td>
                            <td>РњР°С‚РµСЂРёР°Р»С‹</td>
                        </tr>
                    </thead>
                    <tbody>
      `;

      details.forEach((detail, index) => {
        htmlTemplate += `
          <tr>
              <td>${index + 1}</td>
              <td>${detail.part}</td>
              <td>${detail.removalInstallation}</td>
              <td>${detail.repairWork}</td>
              <td>${detail.repairMaterials}</td>
              <td>${detail.paintWork}</td>
              <td>${detail.paintCost}</td>
              <td>${detail.paintMaterials}</td>
              <td>${detail.total}</td>
          </tr>
        `;
      });

      htmlTemplate += `
                    </tbody>
                </table>
                </div>
                <div>
                <p>РРўРћР“Рћ РІ СЂР°Р±РѕС‚Сѓ: <b>${details_length}</b> СЌР»РµРјРµРЅС‚РѕРІ, Р±РѕР»СЊС€Рµ РІ СЂР°Р±РѕС‚Сѓ РЅРёС‡РµРіРѕ РЅРµ Р±РµСЂС‘С‚СЃСЏ</p>
                <p>РС‚РѕРіРѕ СЂР°Р±РѕС‚С‹: <b>${total_works}</b></p>
                </div>
                <div>
                <table>
                    <thead>
                        <tr>
                            <th rowspan="2">в„–</th>
                            <th rowspan="2">Р”РµС‚Р°Р»СЊ</th>
                            <th rowspan="2">РЎРЅСЏС‚РёРµ/РЈСЃС‚Р°РЅРѕРІРєР°/РЎР±РѕСЂРєР°/Р Р°Р·Р±РѕСЂРєР°</th>
                            <th colspan="2">Р РµРјРѕРЅС‚</th>
                            <th colspan="3">РћРєСЂР°СЃРєР°</th>
                            <th rowspan="2">РС‚РѕРіРѕ</th>
                        </tr>
                        <tr>
                            <td>Р Р°Р±РѕС‚Р°</td>
                            <td>РњР°С‚РµСЂРёР°Р»С‹</td>
                            <td>Р Р°Р±РѕС‚Р°</td>
                            <td>РЎС‚РѕРёРјРѕСЃС‚СЊ РєСЂР°СЃРєРё</td>
                            <td>РњР°С‚РµСЂРёР°Р»С‹</td>
                        </tr>
                    </thead>
                    <tbody>
      `;

      details_worker.forEach((detail, index) => {
        htmlTemplate += `
          <tr>
              <td>${index + 1}</td>
              <td>${detail.part}</td>
              <td>${detail.removalInstallation}</td>
              <td>${detail.repairWork}</td>
              <td>${detail.repairMaterials}</td>
              <td>${detail.paintWork}</td>
              <td>${detail.paintCost}</td>
              <td>${detail.paintMaterials}</td>
              <td>${detail.total}</td>
          </tr>
        `;
      });

      htmlTemplate += `
                    </tbody>
                </table>
                </div>
                <div>
                    <p>РС‚РѕРіРѕ Р·Р°РїС‡Р°СЃС‚Рё: <b>${total_details}</b></p>
                    <p>РС‚РѕРіРѕ: <b>${total_details + total_works}</b></p>
                    <p><b>Р’РЅРµСЃРµРЅР° РїСЂРµРґРѕРїР»Р°С‚Р°: <b>${total_discount}</b></b></p>
                </div>
            </body>
            </html>
      `;

      return htmlTemplate;
    } catch (err) {
      logError('OrderDocumentService', 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё Р»РёСЃС‚Р° РѕСЃРјРѕС‚СЂР°:', err);
      throw err;
    }
  }

  async order_outfit(
    sto_id: number, car: string, car_owner: string, car_owner_contact: string,
    details: OutfitDetail[], prices: OutfitPrices, employees: OutfitEmployee[],
  ): Promise<string> {
    try {
      const sto = (await mainDataSource.getRepository(STOEntity).findOneBy({ id: sto_id }))!;
      const { INN: inn, OGRNIP: ogrnip, post_index, address, name, contacts, website } = sto;

      let htmlTemplate = `
        <!DOCTYPE html>
        <html lang="ru">
        <head>
            <meta charset="UTF-8">
            <title>Р—Р°РєР°Р· РЅР°СЂСЏРґ</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.5; margin: 20px; padding: 0; }
                h1, h2, h3 { text-align: center; }
                .container { max-width: 800px; margin: auto; border: 1px solid #ccc; padding: 20px; border-radius: 8px; background-color: #f9f9f9; }
                .highlight { background-color: #f0f0f0; font-weight: bold; padding: 8px; margin: 5px 0; }
                .note { text-align: justify; margin: 5px 0; }
                .details { margin-top: 20px; border-top: 1px solid #ccc; padding-top: 10px; }
                table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                th, td { border: 1px solid #000; padding: 8px; text-align: left; }
                th { background-color: #f0f0f0; }
                .center { text-align: center; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header centered">
                    <h1>РРџ ${name}</h1>
                    <p>РРќРќ ${inn} | РћР“Р РќРРџ ${ogrnip}</p>
                    <p>${post_index} ${address}</p>
                </div>
                <div class="centered">
                    <h2>РђРІС‚РѕС†РµРЅС‚СЂ ${name}</h2>
                    <p>РўРµР». ${contacts}</p>
                    <p><u><a>${website}</a></u></p>
                </div>
                <div class="details highlight">
                    <h3>Р›РёСЃС‚ РѕСЃРјРѕС‚СЂР°</h3>
                    <p class="highlight" style="text-align: right;">${new Date().toLocaleDateString('ru-RU')}</p>
                </div>
                <div class="details">
                    <p class="highlight"><i>Р’Р»Р°РґРµР»РµС† РўРЎ</i> вЂ” ${car} вЂ” ${car_owner} вЂ” ${car_owner_contact}</p>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>в„–</th>
                            <th>Р”РµС‚Р°Р»СЊ</th>
                            <th>Р’РёРґ СЂР°Р±РѕС‚С‹</th>
                            <th>Р РµРјРѕРЅС‚</th>
                            <th>РЎ/РЈ</th>
                            <th>Р /РЎ</th>
                            <th>РћРєСЂР°СЃРєР° Рё РїРѕР»РёСЂРѕРІРєР°</th>
                        </tr>
                    </thead>
                    <tbody>
      `;

      let count_repair = 0, count_su = 0, count_rs = 0, count_painting_and_polishing = 0;

      details.forEach((detail, index) => {
        htmlTemplate += `
          <tr>
              <td>${index + 1}</td>
              <td>${detail.part || ''}</td>
              <td>${detail.type_of_work || ''}</td>
              <td>${detail.repair || ''}</td>
              <td>${detail.su || ''}</td>
              <td>${detail.rs || ''}</td>
              <td>${detail.painting_and_polishing || ''}</td>
          </tr>
        `;
        if (detail.repair) count_repair += detail.repair;
        if (detail.su) count_su += detail.su;
        if (detail.rs) count_rs += detail.rs;
        if (detail.painting_and_polishing) count_painting_and_polishing += detail.painting_and_polishing;
      });

      htmlTemplate += `
                    <tr>
                        <td colspan="1" class="center"><strong>РС‚РѕРіРѕ</strong></td>
                        <td></td>
                        <td></td>
                        <td class="center">${count_repair}</td>
                        <td class="center">${count_su}</td>
                        <td class="center">${count_rs}</td>
                        <td class="center">${count_painting_and_polishing}</td>
                    </tr>
                    <tr>
                        <td colspan="1" class="center"><strong>Р¦РµРЅР°</strong></td>
                        <td></td>
                        <td></td>
                        <td class="center">${prices.repair || ''}</td>
                        <td class="center">${prices.su || ''}</td>
                        <td class="center">${prices.rs || ''}</td>
                        <td class="center">${prices.painting_and_polishing || ''}</td>
                    </tr>
                </tbody>
            </table>
            <table>
                <thead>
                    <tr>
                        <th>в„–</th>
                        <th>Р Р°Р±РѕС‚РЅРёРє</th>
                        <th>Р—Р°СЂРїР»Р°С‚Р°</th>
                    </tr>
                </thead>
                <tbody>
      `;

      employees.forEach((employer, index) => {
        htmlTemplate += `
          <tr>
              <td>${index + 1}</td>
              <td>${employer.name || ''}</td>
              <td>${employer.salary || ''}</td>
          </tr>
        `;
      });

      htmlTemplate += `
                </tbody>
            </table>
            </div>
        </body>
        </html>
      `;

      return htmlTemplate;
    } catch (err) {
      logError('OrderDocumentService', 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё Р·Р°РєР°Р·-РЅР°СЂСЏРґР°:', err);
      throw err;
    }
  }
}

export default new Order();


