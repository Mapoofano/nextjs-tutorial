export const suggestions = [
  {
    kind: 'ride',
    title: 'امروز ساعت ۵ وقت دکتر دارید',
    detail: 'مطب دکتر احمدی',
    reason: 'همان مقصدی که قبلاً با مریم رفتید',
    action: 'آماده‌کردن ماشین',
  },
  {
    kind: 'shopping',
    title: 'خرید همیشگی خانه',
    detail: 'برنج، شیر، نان و دستمال کاغذی',
    reason: 'این سبد را قبلاً ۳ بار سفارش داده‌اید',
    action: 'دیدن و بررسی خرید',
  },
  {
    kind: 'music',
    title: 'موسیقی موردعلاقه شما',
    detail: 'آهنگ‌های هایده و معین',
    reason: 'معمولاً عصرها این آهنگ‌ها را گوش می‌دهید',
    action: 'پخش موسیقی',
  },
] as const;

export const rideDetails = {
  origin: 'خانه شما',
  pickup: 'جلوی در اصلی ساختمان',
  destination: 'مطب دکتر احمدی',
  address: 'خیابان ولیعصر، نزدیک پارک ساعی',
  trust: 'این همان مقصدی است که مریم برای شما ذخیره کرده',
  arrival: 'حدود ۸ دقیقه دیگر',
  price: 92000,
  payment: 'پرداخت از کیف پول شما',
  driver: {
    name: 'رضا محمدی',
    car: 'سمند سفید',
    plate: ['۶۷', '۱۲۳ ب ۴۵', 'ایران'],
  },
};

export type ShoppingItem = {
  key: string;
  name: string;
  emoji: string;
  unit: string;
  quantity: number;
  price: number;
  trust: string;
  unavailable?: boolean;
};

export const initialShoppingItems: ShoppingItem[] = [
  {
    key: 'rice',
    name: 'برنج ایرانی',
    emoji: '🍚',
    unit: 'بسته ۵ کیلویی',
    quantity: 1,
    price: 685000,
    trust: 'این محصول را قبلاً خریده‌اید',
  },
  {
    key: 'milk',
    name: 'شیر کم‌چرب همیشگی',
    emoji: '🥛',
    unit: 'یک لیتری',
    quantity: 2,
    price: 39000,
    trust: 'انتخاب مورداعتماد شما',
    unavailable: true,
  },
  {
    key: 'bread',
    name: 'نان سنگک',
    emoji: '🥖',
    unit: 'تازه',
    quantity: 2,
    price: 18000,
    trust: 'خرید همیشگی شما',
  },
  {
    key: 'tissue',
    name: 'دستمال کاغذی',
    emoji: '🧻',
    unit: 'بسته ۳ عددی',
    quantity: 1,
    price: 116000,
    trust: 'پیشنهاد مریم',
  },
];

export const milkReplacement: ShoppingItem = {
  key: 'milk-replacement',
  name: 'شیر کم‌چرب پاک',
  emoji: '🥛',
  unit: 'یک لیتری',
  quantity: 2,
  price: 42000,
  trust: 'شیر پیشنهادی مریم',
};

export const songs = [
  { title: 'سوغاتی', artist: 'هایده' },
  { title: 'یکی را دوست می‌دارم', artist: 'معین' },
  { title: 'گل سنگم', artist: 'هایده' },
  { title: 'سفر', artist: 'معین' },
] as const;

export const trustedChoices = [
  {
    key: 'places',
    title: 'مقصدهای ذخیره‌شده',
    value: 'خانه، مطب دکتر احمدی، خانه مریم',
    note: 'برای درخواست ماشین، نام‌های آشنا را می‌بینید.',
  },
  {
    key: 'shopping',
    title: 'خریدهای همیشگی',
    value: 'برنج ایرانی، شیر کم‌چرب، نان سنگک',
    note: 'پیش از هر سفارش می‌توانید همه چیز را بررسی کنید.',
  },
  {
    key: 'music',
    title: 'موسیقی موردعلاقه',
    value: 'هایده و معین',
    note: 'این فهرست هنگام عصر پیشنهاد می‌شود.',
  },
] as const;

export const initialActivities = [
  {
    key: 'ride-old',
    title: 'ماشین برای مطب دکتر احمدی درخواست شد',
    time: 'دوشنبه، ساعت ۴:۳۵',
    status: 'انجام شد',
    type: 'ride',
  },
  {
    key: 'shopping-old',
    title: 'خرید خانه ثبت شد',
    time: 'شنبه، ساعت ۱۰:۲۰',
    status: 'انجام شد',
    type: 'shopping',
  },
  {
    key: 'music-old',
    title: 'موسیقی پخش شد',
    time: 'دیروز، ساعت ۶ عصر',
    status: 'انجام شد',
    type: 'music',
  },
] as const;
