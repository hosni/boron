<?php

declare(strict_types=1);

namespace Boron;

/** Built-in identifiers. Applications may also supply their own enum cases. */
enum Calendar: string
{
    case Gregorian = 'gregorian';
    case Jalali = 'jalali';
    case Hijri = 'hijri';
    case JalaliAstronomical = 'jalali-astronomical';
    case JalaliIntl = 'jalali-intl';
    case HijriIntl = 'hijri-intl';
    case HijriUmalqura = 'hijri-umalqura';
    case HijriAstronomical = 'hijri-astronomical';
    case GregorianIntl = 'gregorian-intl';
}
