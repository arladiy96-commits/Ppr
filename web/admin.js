import {hero,row} from './ui.js';
export function adminView(db){
 return hero('Управление','Локальная база ППР')+'<section>'+row('newasset','Добавить оборудование','Паспорт и место установки')+row('catalog','QR-коды оборудования',db.assets.length+' паспортов · открой станок для получения кода')+row('newrule','Назначить работу','Регламент, смена и периодичность')+row('journal','Журнал работ',db.log.length+' записей')+'</section>';
}
