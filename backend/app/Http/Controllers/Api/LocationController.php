<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    private const GOVERNORATES = [
        ['1', 'القاهرة', 'cairo'], ['2', 'الجيزة', 'giza'], ['3', 'الإسكندرية', 'alexandria'],
        ['4', 'القليوبية', 'qalyubia'], ['5', 'الدقهلية', 'dakahlia'], ['6', 'الشرقية', 'sharqia'],
        ['7', 'البحيرة', 'beheira'], ['8', 'الغربية', 'gharbia'], ['9', 'المنوفية', 'monufia'],
        ['10', 'كفر الشيخ', 'kafr-el-sheikh'], ['11', 'دمياط', 'damietta'], ['12', 'بورسعيد', 'port-said'],
        ['13', 'الإسماعيلية', 'ismailia'], ['14', 'السويس', 'suez'], ['15', 'الفيوم', 'faiyum'],
        ['16', 'بني سويف', 'beni-suef'], ['17', 'المنيا', 'minya'], ['18', 'أسيوط', 'asyut'],
        ['19', 'سوهاج', 'sohag'], ['20', 'قنا', 'qena'], ['21', 'الأقصر', 'luxor'],
        ['22', 'أسوان', 'aswan'], ['23', 'البحر الأحمر', 'red-sea'], ['24', 'مطروح', 'matrouh'],
        ['25', 'شمال سيناء', 'north-sinai'], ['26', 'جنوب سيناء', 'south-sinai'], ['27', 'الوادي الجديد', 'new-valley'],
    ];

    private const AREAS = [
        'cairo' => ['الماظة', 'العتبة', 'باب الشعرية', 'مدينة بدر', 'البساتين', 'مدينة نصر', 'المعادي', 'مصر الجديدة'],
        'giza' => ['الدقي', 'المهندسين', 'الهرم', 'فيصل', '6 أكتوبر', 'الشيخ زايد'],
        'alex' => ['سموحة', 'سيدي جابر', 'المنتزه', 'العجمي', 'العصافرة'],
        'damietta' => ['دمياط الجديدة', 'رأس البر', 'فارسكور'],
        'gharbia' => ['طنطا', 'المحلة الكبرى', 'كفر الزيات'],
        'dakahlia' => ['المنصورة', 'ميت غمر', 'طلخا'],
        'sharqia' => ['الزقازيق', 'العاشر من رمضان', 'بلبيس'],
    ];

    public function index(Request $request): JsonResponse
    {
        if ($city = $request->query('city')) {
            $areas = self::AREAS[$city] ?? [];
            return response()->json(['data' => collect($areas)->values()->map(fn (string $name, int $index) => [
                'id' => $city.'-'.$index,
                'name' => $name,
            ])]);
        }

        return response()->json(['data' => collect(self::GOVERNORATES)->map(fn (array $row) => [
            'id' => $row[0],
            'name' => $row[1],
            'slug' => $row[2],
        ])]);
    }
}
