type Area = { id: string; name: string };
type City = { id: string; name: string; areas: Area[] };

function makeCity(id: string, name: string, areas: string[]): City {
  return { id, name, areas: areas.map((a, i) => ({ id: `${id}-${i}`, name: a })) };
}

export const LOCATIONS: City[] = [
  makeCity('cairo', 'القاهرة', ['الماظة', 'العتبة', 'باب الشعرية', 'مدينة بدر', 'البساتين', 'مدينة نصر', 'المعادي', 'مصر الجديدة']),
  makeCity('giza', 'الجيزة', ['الدقي', 'المهندسين', 'الهرم', 'فيصل', '6 أكتوبر', 'الشيخ زايد']),
  makeCity('alex', 'الأسكندرية', ['سموحة', 'سيدي جابر', 'المنتزه', 'العجمي', 'العصافرة']),
  makeCity('damietta', 'دمياط', ['دمياط الجديدة', 'رأس البر', 'فارسكور']),
  makeCity('gharbia', 'الغربية', ['طنطا', 'المحلة الكبرى', 'كفر الزيات']),
  makeCity('dakahlia', 'الدقهلية', ['المنصورة', 'ميت غمر', 'طلخا']),
  makeCity('sharqia', 'الشرقية', ['الزقازيق', 'العاشر من رمضان', 'بلبيس']),
];

export type LocationValue = { cityId: string; areaId: string };

