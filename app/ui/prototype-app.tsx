'use client';

import {
  initialActivities,
  initialShoppingItems,
  milkReplacement,
  rideDetails,
  songs,
  suggestions,
  trustedChoices,
  type ShoppingItem,
} from '@/app/lib/prototype-data';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Toaster } from '@/components/ui/sonner';
import {
  ArrowRight,
  BadgeCheck,
  CarFront,
  Check,
  CheckCircle2,
  ChevronLeft,
  CircleHelp,
  CircleUserRound,
  ClipboardCheck,
  Clock3,
  Headphones,
  HeartHandshake,
  Home as HomeIcon,
  ListMusic,
  LoaderCircle,
  MapPin,
  Minus,
  MoreHorizontal,
  Music2,
  Navigation,
  PackageCheck,
  Pause,
  Pencil,
  Phone,
  Play,
  Plus,
  ReceiptText,
  RotateCcw,
  Settings2,
  ShieldCheck,
  ShoppingBasket,
  SkipBack,
  SkipForward,
  Store,
  Trash2,
  TriangleAlert,
  Users,
  WalletCards,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

type Tab = 'home' | 'activity' | 'trusted';
type Flow =
  | 'none'
  | 'ride-review'
  | 'ride-status'
  | 'shopping'
  | 'shopping-summary'
  | 'shopping-success'
  | 'music';
type RideStatus = 'idle' | 'searching' | 'found' | 'arrived' | 'failed';
type ActivityStatus = 'انجام شد' | 'در حال انجام' | 'لغو شد';
type ActivityType = 'ride' | 'shopping' | 'music';

type Activity = {
  key: string;
  title: string;
  time: string;
  status: ActivityStatus;
  type: ActivityType;
  detail?: string;
};

const navigationItems = [
  { key: 'home', label: 'خانه', icon: HomeIcon },
  { key: 'activity', label: 'کارهای من', icon: ClipboardCheck },
  { key: 'trusted', label: 'انتخاب‌های من', icon: HeartHandshake },
] as const;

const suggestionIcons = {
  ride: CarFront,
  shopping: ShoppingBasket,
  music: Music2,
};

const suggestionStyles = {
  ride: 'bg-sky-50 text-sky-700 border-sky-100',
  shopping: 'bg-amber-50 text-amber-800 border-amber-100',
  music: 'bg-rose-50 text-rose-700 border-rose-100',
};

const pageTitles: Record<Exclude<Flow, 'none'>, string> = {
  'ride-review': 'بررسی درخواست ماشین',
  'ride-status': 'وضعیت ماشین',
  shopping: 'خرید همیشگی خانه',
  'shopping-summary': 'بررسی نهایی خرید',
  'shopping-success': 'سفارش ثبت شد',
  music: 'موسیقی موردعلاقه من',
};

function formatNumber(value: number) {
  return value.toLocaleString('fa-IR');
}

function formatMoney(value: number) {
  return `${formatNumber(value)} تومان`;
}

function StatusBadge({ status }: { status: ActivityStatus }) {
  const styles = {
    'انجام شد': 'border-emerald-200 bg-emerald-50 text-emerald-800',
    'در حال انجام': 'border-amber-200 bg-amber-50 text-amber-800',
    'لغو شد': 'border-red-200 bg-red-50 text-red-800',
  };

  return (
    <Badge variant="outline" className={styles[status]}>
      {status}
    </Badge>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="space-y-1">
      <h2 className="text-2xl font-bold leading-relaxed tracking-tight">
        {title}
      </h2>
      {description ? (
        <p className="text-base leading-7 text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}

function NavButton({
  active,
  icon: Icon,
  label,
  onClick,
  desktop = false,
}: {
  active: boolean;
  icon: typeof HomeIcon;
  label: string;
  onClick: () => void;
  desktop?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={
        desktop
          ? `min-h-14 flex w-full items-center gap-3 rounded-xl px-4 text-right text-base font-bold transition-colors ${
              active
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`
          : `min-h-16 flex flex-1 flex-col items-center justify-center gap-1 rounded-xl text-xs font-bold transition-colors ${
              active ? 'bg-accent text-primary' : 'text-muted-foreground'
            }`
      }
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

export function PrototypeApp() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [flow, setFlow] = useState<Flow>('none');
  const [rideStatus, setRideStatus] = useState<RideStatus>('idle');
  const [shoppingItems, setShoppingItems] =
    useState<ShoppingItem[]>(initialShoppingItems);
  const [milkDecision, setMilkDecision] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [songIndex, setSongIndex] = useState(0);
  const [musicProgress, setMusicProgress] = useState(28);
  const [activities, setActivities] = useState<Activity[]>(
    initialActivities.map((activity) => ({ ...activity })) as Activity[],
  );
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(
    null,
  );
  const [editChoice, setEditChoice] = useState<
    (typeof trustedChoices)[number] | null
  >(null);
  const [trustedValues, setTrustedValues] = useState<Record<string, string>>(
    Object.fromEntries(
      trustedChoices.map((choice) => [choice.key, choice.value]),
    ),
  );
  const [demoUnavailable, setDemoUnavailable] = useState(true);
  const [demoRideFailure, setDemoRideFailure] = useState(false);

  useEffect(() => {
    if (rideStatus !== 'searching') return;

    const timer = window.setTimeout(() => {
      if (demoRideFailure) {
        setRideStatus('failed');
        setActivities((current) =>
          current.map((activity) =>
            activity.key === 'ride-current'
              ? { ...activity, status: 'لغو شد' }
              : activity,
          ),
        );
        toast.error('راننده نتوانست سفر را انجام دهد');
        return;
      }

      setRideStatus('found');
      toast.success('ماشین پیدا شد');
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [demoRideFailure, rideStatus]);

  useEffect(() => {
    if (rideStatus !== 'found') return;

    const timer = window.setTimeout(() => {
      setRideStatus('arrived');
      setActivities((current) =>
        current.map((activity) =>
          activity.key === 'ride-current'
            ? { ...activity, status: 'انجام شد' }
            : activity,
        ),
      );
      toast.success('راننده جلوی در اصلی رسید');
    }, 2600);

    return () => window.clearTimeout(timer);
  }, [rideStatus]);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = window.setInterval(() => {
      setMusicProgress((current) => {
        if (current >= 98) {
          setSongIndex((index) => (index + 1) % songs.length);
          return 0;
        }
        return current + 2;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const availableShoppingItems = useMemo(
    () =>
      shoppingItems.filter((item) => !(demoUnavailable && item.unavailable)),
    [demoUnavailable, shoppingItems],
  );

  const shoppingTotal = useMemo(
    () =>
      availableShoppingItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      ),
    [availableShoppingItems],
  );

  const navigate = (tab: Tab) => {
    setActiveTab(tab);
    setFlow('none');
    setIsPlaying(false);
  };

  const returnHome = () => {
    setFlow('none');
    setActiveTab('home');
    setIsPlaying(false);
  };

  const openSuggestion = (kind: (typeof suggestions)[number]['kind']) => {
    if (kind === 'ride') setFlow('ride-review');
    if (kind === 'shopping') setFlow('shopping');
    if (kind === 'music') setFlow('music');
  };

  const requestRide = () => {
    setFlow('ride-status');
    setRideStatus('searching');
    setActivities((current) => [
      {
        key: 'ride-current',
        title: 'ماشین برای مطب دکتر احمدی درخواست شد',
        time: 'امروز، همین حالا',
        status: 'در حال انجام',
        type: 'ride',
        detail: `${rideDetails.origin} تا ${rideDetails.destination}`,
      },
      ...current.filter((activity) => activity.key !== 'ride-current'),
    ]);
    toast.success('درخواست شما ثبت شد', {
      description: 'حالا برای شما ماشین پیدا می‌کنیم.',
    });
  };

  const changeQuantity = (key: string, change: number) => {
    setShoppingItems((current) =>
      current.map((item) =>
        item.key === key
          ? { ...item, quantity: Math.max(1, item.quantity + change) }
          : item,
      ),
    );
  };

  const removeItem = (key: string) => {
    setShoppingItems((current) => current.filter((item) => item.key !== key));
    toast('از خرید حذف شد', {
      action: {
        label: 'برگردان',
        onClick: () => {
          const item = initialShoppingItems.find(
            (candidate) => candidate.key === key,
          );
          if (item) setShoppingItems((current) => [...current, item]);
        },
      },
    });
  };

  const applyMilkDecision = () => {
    if (!milkDecision) return;

    setShoppingItems((current) => {
      const withoutMilk = current.filter((item) => item.key !== 'milk');
      return milkDecision === 'replace'
        ? [...withoutMilk, milkReplacement]
        : withoutMilk;
    });
    toast.success(
      milkDecision === 'replace'
        ? 'شیر پیشنهادی جایگزین شد'
        : 'شیر از این خرید حذف شد',
    );
  };

  const submitOrder = () => {
    setFlow('shopping-success');
    setActivities((current) => [
      {
        key: 'shopping-current',
        title: 'خرید خانه ثبت شد',
        time: 'امروز، همین حالا',
        status: 'در حال انجام',
        type: 'shopping',
        detail: `${formatNumber(
          availableShoppingItems.length,
        )} قلم، ${formatMoney(shoppingTotal)}`,
      },
      ...current.filter((activity) => activity.key !== 'shopping-current'),
    ]);
    toast.success('سفارش شما ثبت شد');
  };

  const cancelOrder = () => {
    setActivities((current) =>
      current.map((activity) =>
        activity.key === 'shopping-current'
          ? { ...activity, status: 'لغو شد' }
          : activity,
      ),
    );
    toast.success('سفارش لغو شد و مبلغی پرداخت نمی‌شود');
    returnHome();
  };

  const toggleMusic = () => {
    setIsPlaying((current) => {
      if (!current) {
        setActivities((activities) => [
          {
            key: 'music-current',
            title: 'موسیقی پخش شد',
            time: 'امروز، همین حالا',
            status: 'انجام شد',
            type: 'music',
            detail: `${songs[songIndex].title} از ${songs[songIndex].artist}`,
          },
          ...activities.filter((activity) => activity.key !== 'music-current'),
        ]);
        toast.success('موسیقی در حال پخش است');
      }
      return !current;
    });
  };

  const changeSong = (direction: number) => {
    setSongIndex(
      (current) => (current + direction + songs.length) % songs.length,
    );
    setMusicProgress(0);
  };

  const resetDemo = () => {
    setActiveTab('home');
    setFlow('none');
    setRideStatus('idle');
    setShoppingItems(initialShoppingItems);
    setMilkDecision('');
    setIsPlaying(false);
    setSongIndex(0);
    setMusicProgress(28);
    setActivities(
      initialActivities.map((activity) => ({ ...activity })) as Activity[],
    );
    setTrustedValues(
      Object.fromEntries(
        trustedChoices.map((choice) => [choice.key, choice.value]),
      ),
    );
    setDemoUnavailable(true);
    setDemoRideFailure(false);
    toast.success('نمونه به حالت اول برگشت');
  };

  const simulateSuccess = () => {
    if (flow === 'ride-status' || flow === 'ride-review') {
      setFlow('ride-status');
      setRideStatus('arrived');
      setActivities((current) => [
        {
          key: 'ride-current',
          title: 'ماشین برای مطب دکتر احمدی درخواست شد',
          time: 'امروز، همین حالا',
          status: 'انجام شد',
          type: 'ride',
          detail: `${rideDetails.origin} تا ${rideDetails.destination}`,
        },
        ...current.filter((activity) => activity.key !== 'ride-current'),
      ]);
      toast.success('راننده رسید');
      return;
    }
    if (flow === 'shopping' || flow === 'shopping-summary') {
      submitOrder();
      return;
    }
    toast.success('حالت موفقیت آماده شد');
  };

  const renderContent = () => {
    if (flow === 'ride-review') {
      return (
        <RideReview
          onConfirm={requestRide}
          onChange={() =>
            toast('برای نمونه آزمایشی، مریم باید مقصد دیگری ذخیره کند.')
          }
        />
      );
    }

    if (flow === 'ride-status') {
      return (
        <RideStatusView
          status={rideStatus}
          onRetry={() => {
            setDemoRideFailure(false);
            setRideStatus('searching');
          }}
          onHome={returnHome}
        />
      );
    }

    if (flow === 'shopping') {
      return (
        <ShoppingView
          items={shoppingItems}
          unavailable={demoUnavailable}
          milkDecision={milkDecision}
          onMilkDecision={setMilkDecision}
          onApplyMilkDecision={applyMilkDecision}
          onQuantityChange={changeQuantity}
          onRemove={removeItem}
          onReview={() => setFlow('shopping-summary')}
          canReview={!demoUnavailable || milkDecision !== ''}
        />
      );
    }

    if (flow === 'shopping-summary') {
      return (
        <ShoppingSummary
          items={availableShoppingItems}
          total={shoppingTotal}
          onBack={() => setFlow('shopping')}
          onSubmit={submitOrder}
        />
      );
    }

    if (flow === 'shopping-success') {
      return <ShoppingSuccess onHome={returnHome} onCancel={cancelOrder} />;
    }

    if (flow === 'music') {
      return (
        <MusicView
          playing={isPlaying}
          songIndex={songIndex}
          progress={musicProgress}
          onToggle={toggleMusic}
          onPrevious={() => changeSong(-1)}
          onNext={() => changeSong(1)}
        />
      );
    }

    if (activeTab === 'activity') {
      return (
        <ActivityView activities={activities} onSelect={setSelectedActivity} />
      );
    }

    if (activeTab === 'trusted') {
      return <TrustedView values={trustedValues} onEdit={setEditChoice} />;
    }

    return <HomeView onOpenSuggestion={openSuggestion} />;
  };

  const isFlowOpen = flow !== 'none';

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto min-h-screen max-w-6xl md:grid md:grid-cols-[230px_minmax(0,720px)] md:justify-center md:gap-10 md:px-8">
        <aside className="hidden py-8 md:flex md:flex-col">
          <div className="mb-10 flex items-center gap-3 px-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <HeartHandshake className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-bold">همراه من</p>
              <p className="text-xs text-muted-foreground">
                کارهای آشنا، ساده‌تر
              </p>
            </div>
          </div>
          <nav className="space-y-2" aria-label="بخش‌های اصلی">
            {navigationItems.map((item) => (
              <NavButton
                key={item.key}
                desktop
                active={!isFlowOpen && activeTab === item.key}
                icon={item.icon}
                label={item.label}
                onClick={() => navigate(item.key)}
              />
            ))}
          </nav>
          <HelpSheet className="mt-auto" />
        </aside>

        <div className="min-w-0 pb-28 md:pb-12">
          <header className="sticky top-0 z-20 border-b bg-background/95 px-5 py-4 backdrop-blur md:static md:border-0 md:bg-transparent md:px-0 md:pb-5 md:pt-9">
            <div className="min-h-12 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {isFlowOpen ? (
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-11 w-11 shrink-0 rounded-full"
                    onClick={() => {
                      if (flow === 'shopping-summary') {
                        setFlow('shopping');
                        return;
                      }
                      returnHome();
                    }}
                    aria-label="بازگشت"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground md:hidden">
                    <HeartHandshake className="h-6 w-6" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-xl font-bold">
                    {isFlowOpen
                      ? pageTitles[flow]
                      : activeTab === 'home'
                        ? 'سلام، عصر شما بخیر'
                        : activeTab === 'activity'
                          ? 'کارهای انجام‌شده'
                          : 'انتخاب‌های مورداعتماد من'}
                  </p>
                  {!isFlowOpen && activeTab === 'home' ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      چند کار آماده برای امروز دارید
                    </p>
                  ) : null}
                </div>
              </div>
              <HelpSheet className="md:hidden" />
            </div>
          </header>

          <main className="px-5 py-6 md:px-0 md:py-2">{renderContent()}</main>
        </div>
      </div>

      <nav
        className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t bg-background px-2 pt-2 md:hidden"
        aria-label="بخش‌های اصلی"
      >
        <div className="mx-auto flex max-w-lg gap-1">
          {navigationItems.map((item) => (
            <NavButton
              key={item.key}
              active={!isFlowOpen && activeTab === item.key}
              icon={item.icon}
              label={item.label}
              onClick={() => navigate(item.key)}
            />
          ))}
        </div>
      </nav>

      <DemoSheet
        unavailable={demoUnavailable}
        rideFailure={demoRideFailure}
        onUnavailableChange={setDemoUnavailable}
        onRideFailureChange={setDemoRideFailure}
        onReset={resetDemo}
        onSuccess={simulateSuccess}
      />

      <ActivityDetails
        activity={selectedActivity}
        onOpenChange={(open) => {
          if (!open) setSelectedActivity(null);
        }}
      />

      <EditTrustedChoice
        choice={editChoice}
        value={editChoice ? trustedValues[editChoice.key] : ''}
        onSave={(value) => {
          if (!editChoice) return;
          setTrustedValues((current) => ({
            ...current,
            [editChoice.key]: value,
          }));
        }}
        onOpenChange={(open) => {
          if (!open) setEditChoice(null);
        }}
      />

      <Toaster dir="rtl" position="top-center" richColors closeButton />
    </div>
  );
}

function HomeView({
  onOpenSuggestion,
}: {
  onOpenSuggestion: (kind: (typeof suggestions)[number]['kind']) => void;
}) {
  return (
    <div className="space-y-6">
      <SectionHeading
        title="پیشنهادهای امروز"
        description="براساس کارهایی که قبلاً با موفقیت انجام داده‌اید"
      />
      <div className="space-y-4">
        {suggestions.map((suggestion) => {
          const Icon = suggestionIcons[suggestion.kind];
          return (
            <Card key={suggestion.kind} className="overflow-hidden shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${
                      suggestionStyles[suggestion.kind]
                    }`}
                  >
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <CardTitle className="text-xl leading-8">
                      {suggestion.title}
                    </CardTitle>
                    <CardDescription className="text-base leading-7">
                      {suggestion.detail}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pb-4">
                <div className="flex items-start gap-2 rounded-xl bg-muted px-3 py-3 text-sm leading-6 text-muted-foreground">
                  <ShieldCheck
                    className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{suggestion.reason}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  className="h-12 w-full justify-between rounded-xl px-5 text-base"
                  onClick={() => onOpenSuggestion(suggestion.kind)}
                >
                  {suggestion.action}
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
      <OtherTasksSheet onOpenSuggestion={onOpenSuggestion} />
      <p className="text-center text-sm leading-6 text-muted-foreground">
        هیچ کاری بدون بررسی و تأیید شما انجام نمی‌شود.
      </p>
    </div>
  );
}

function RideReview({
  onConfirm,
  onChange,
}: {
  onConfirm: () => void;
  onChange: () => void;
}) {
  return (
    <div className="space-y-5">
      <Alert className="border-primary/25 bg-accent/60">
        <ShieldCheck className="h-5 w-5 text-primary" />
        <AlertTitle className="text-base">مقصد مورداعتماد</AlertTitle>
        <AlertDescription className="mt-1 text-sm leading-6">
          {rideDetails.trust}
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">مسیر شما</CardTitle>
          <CardDescription className="text-base">
            بدون نیاز به انتخاب روی نقشه
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex gap-3">
            <Navigation className="mt-1 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="font-bold">{rideDetails.origin}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                سوار شدن: {rideDetails.pickup}
              </p>
            </div>
          </div>
          <Separator />
          <div className="flex gap-3">
            <MapPin className="mt-1 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="font-bold">{rideDetails.destination}</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {rideDetails.address}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="grid gap-4 pt-6 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <Clock3 className="h-5 w-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">زمان رسیدن</p>
              <p className="mt-1 font-bold">{rideDetails.arrival}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <WalletCards className="h-5 w-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">هزینه تقریبی</p>
              <p className="mt-1 font-bold">{formatMoney(rideDetails.price)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <BadgeCheck className="h-5 w-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">روش پرداخت</p>
              <p className="mt-1 font-bold">{rideDetails.payment}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button className="h-14 w-full rounded-xl text-lg">
              بله، ماشین بگیر
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent dir="rtl" className="max-w-[calc(100%-2rem)]">
            <AlertDialogHeader className="text-right sm:text-right">
              <AlertDialogTitle className="text-xl">
                درخواست ماشین ثبت شود؟
              </AlertDialogTitle>
              <AlertDialogDescription className="text-base leading-7">
                ماشین از خانه شما به مطب دکتر احمدی می‌آید. هزینه تقریبی{' '}
                {formatMoney(rideDetails.price)} است.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-2 sm:flex-row-reverse">
              <AlertDialogAction className="h-12" onClick={onConfirm}>
                بله، درخواست کن
              </AlertDialogAction>
              <AlertDialogCancel className="h-12">
                دوباره بررسی می‌کنم
              </AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button
          variant="outline"
          className="h-12 w-full rounded-xl text-base"
          onClick={onChange}
        >
          می‌خواهم تغییرش بدهم
        </Button>
      </div>
      <p className="text-center text-sm text-muted-foreground">
        تا دکمه تأیید را نزنید، درخواستی فرستاده نمی‌شود.
      </p>
    </div>
  );
}

function RideStatusView({
  status,
  onRetry,
  onHome,
}: {
  status: RideStatus;
  onRetry: () => void;
  onHome: () => void;
}) {
  const statusContent = {
    idle: {
      title: 'آماده درخواست',
      description: 'هنوز درخواستی فرستاده نشده است.',
      progress: 0,
    },
    searching: {
      title: 'در حال پیدا کردن ماشین',
      description: 'درخواست شما ثبت شده؛ کمی صبر کنید.',
      progress: 35,
    },
    found: {
      title: 'ماشین پیدا شد',
      description: 'راننده در راه خانه شماست.',
      progress: 70,
    },
    arrived: {
      title: 'راننده رسید',
      description: 'راننده جلوی در اصلی ساختمان منتظر شماست.',
      progress: 100,
    },
    failed: {
      title: 'این راننده نتوانست بیاید',
      description: 'درخواست قبلی لغو شد و هزینه‌ای از شما کم نمی‌شود.',
      progress: 0,
    },
  }[status];

  if (status === 'failed') {
    return (
      <div className="space-y-5">
        <Alert variant="destructive">
          <XCircle className="h-5 w-5" />
          <AlertTitle className="text-lg">{statusContent.title}</AlertTitle>
          <AlertDescription className="mt-2 text-base leading-7">
            {statusContent.description}
          </AlertDescription>
        </Alert>
        <Card>
          <CardContent className="space-y-3 pt-6">
            <Button className="h-14 w-full text-lg" onClick={onRetry}>
              یک ماشین دیگر پیدا کن
            </Button>
            <Button
              variant="outline"
              className="h-12 w-full text-base"
              onClick={onHome}
            >
              بازگشت به خانه
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5" aria-live="polite">
      <Card className={status === 'arrived' ? 'border-primary/40' : undefined}>
        <CardHeader className="items-center text-center">
          <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-accent text-primary">
            {status === 'searching' ? (
              <LoaderCircle className="h-10 w-10 animate-spin" />
            ) : status === 'arrived' ? (
              <CheckCircle2 className="h-10 w-10" />
            ) : (
              <CarFront className="h-10 w-10" />
            )}
          </div>
          <CardTitle className="text-2xl">{statusContent.title}</CardTitle>
          <CardDescription className="text-base leading-7">
            {statusContent.description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={statusContent.progress} className="h-3" />
          <div className="mt-3 flex justify-between text-xs text-muted-foreground">
            <span>درخواست ثبت شد</span>
            <span>راننده رسید</span>
          </div>
        </CardContent>
      </Card>

      {status === 'found' || status === 'arrived' ? (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Avatar className="h-14 w-14 border">
                <AvatarFallback className="bg-secondary text-lg font-bold">
                  رم
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-xl">
                  {rideDetails.driver.name}
                </CardTitle>
                <CardDescription className="mt-1 text-base">
                  {rideDetails.driver.car}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <p className="mb-2 text-sm text-muted-foreground">پلاک ماشین</p>
              <div
                className="flex h-16 items-stretch overflow-hidden rounded-lg border-2 border-foreground bg-white text-foreground"
                aria-label="پلاک ۶۷، ۱۲۳ ب ۴۵، ایران"
              >
                <span className="min-w-16 flex items-center justify-center border-l-2 px-2 text-2xl font-bold">
                  {rideDetails.driver.plate[0]}
                </span>
                <span className="flex flex-1 items-center justify-center px-3 text-2xl font-bold">
                  {rideDetails.driver.plate[1]}
                </span>
                <span className="flex w-16 flex-col items-center justify-center bg-sky-700 text-xs text-white">
                  <span>🇮🇷</span>
                  <span>{rideDetails.driver.plate[2]}</span>
                </span>
              </div>
            </div>
            <Alert className="bg-muted/60">
              <MapPin className="h-5 w-5 text-primary" />
              <AlertTitle>محل سوار شدن</AlertTitle>
              <AlertDescription className="mt-1 text-base">
                {rideDetails.pickup}
              </AlertDescription>
            </Alert>
          </CardContent>
          <CardFooter className="grid gap-3 sm:grid-cols-2">
            <Button
              className="h-14 text-base"
              onClick={() => toast.success('در حال تماس با راننده')}
            >
              <Phone className="h-5 w-5" />
              تماس با راننده
            </Button>
            <Button
              variant="outline"
              className="h-14 text-base"
              onClick={() => toast('مریم از درخواست کمک شما باخبر می‌شود.')}
            >
              <CircleHelp className="h-5 w-5" />
              کمک می‌خواهم
            </Button>
          </CardFooter>
        </Card>
      ) : null}

      {status === 'arrived' ? (
        <>
          <Alert className="border-emerald-200 bg-emerald-50 text-emerald-950">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" />
            <AlertTitle className="text-base">این کار انجام شد</AlertTitle>
            <AlertDescription className="mt-1 leading-6">
              امروز خودتان ماشین مورداعتمادتان را درخواست کردید.
            </AlertDescription>
          </Alert>
          <Button className="h-12 w-full text-base" onClick={onHome}>
            بازگشت به پیشنهادها
          </Button>
        </>
      ) : null}
    </div>
  );
}

function ShoppingView({
  items,
  unavailable,
  milkDecision,
  onMilkDecision,
  onApplyMilkDecision,
  onQuantityChange,
  onRemove,
  onReview,
  canReview,
}: {
  items: ShoppingItem[];
  unavailable: boolean;
  milkDecision: string;
  onMilkDecision: (value: string) => void;
  onApplyMilkDecision: () => void;
  onQuantityChange: (key: string, change: number) => void;
  onRemove: (key: string) => void;
  onReview: () => void;
  canReview: boolean;
}) {
  const milkNeedsDecision =
    unavailable && items.some((item) => item.key === 'milk');

  return (
    <div className="space-y-5">
      <Alert className="border-primary/25 bg-accent/60">
        <ShoppingBasket className="h-5 w-5 text-primary" />
        <AlertTitle>خرید آشنای شما آماده است</AlertTitle>
        <AlertDescription className="mt-1 leading-6">
          این سبد را قبلاً ۳ بار سفارش داده‌اید. پیش از ثبت می‌توانید آن را
          تغییر دهید.
        </AlertDescription>
      </Alert>

      {milkNeedsDecision ? (
        <Card className="border-amber-300 bg-amber-50/70">
          <CardHeader>
            <div className="flex items-center gap-3">
              <TriangleAlert className="h-6 w-6 text-amber-700" />
              <div>
                <CardTitle className="text-lg">
                  شیر همیشگی شما موجود نیست
                </CardTitle>
                <CardDescription className="mt-1 text-sm">
                  یکی از این دو انتخاب را مشخص کنید.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={milkDecision}
              onValueChange={onMilkDecision}
              className="space-y-3"
            >
              <label className="min-h-14 flex cursor-pointer items-center gap-3 rounded-xl border bg-background p-4">
                <RadioGroupItem value="replace" id="replace-milk" />
                <span className="flex-1">
                  <strong className="block">شیر پیشنهادی مریم</strong>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    شیر کم‌چرب پاک، هر عدد {formatMoney(42000)}
                  </span>
                </span>
              </label>
              <label className="min-h-14 flex cursor-pointer items-center gap-3 rounded-xl border bg-background p-4">
                <RadioGroupItem value="skip" id="skip-milk" />
                <span className="font-bold">فعلاً شیر نمی‌خواهم</span>
              </label>
            </RadioGroup>
          </CardContent>
          <CardFooter>
            <Button
              variant="secondary"
              className="h-12 w-full"
              disabled={!milkDecision}
              onClick={onApplyMilkDecision}
            >
              ثبت این انتخاب
            </Button>
          </CardFooter>
        </Card>
      ) : null}

      <div className="space-y-3">
        {items.map((item) => {
          const isUnavailable =
            unavailable && item.unavailable && item.key === 'milk';
          return (
            <Card
              key={item.key}
              className={isUnavailable ? 'opacity-60' : undefined}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-muted text-3xl">
                    {item.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold leading-7">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.unit}
                        </p>
                      </div>
                      {isUnavailable ? (
                        <Badge variant="destructive">ناموجود</Badge>
                      ) : (
                        <p className="whitespace-nowrap font-bold">
                          {formatMoney(item.price * item.quantity)}
                        </p>
                      )}
                    </div>
                    <p className="mt-2 flex items-center gap-1 text-xs text-primary">
                      <ShieldCheck className="h-4 w-4" />
                      {item.trust}
                    </p>
                    {!isUnavailable ? (
                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-11 w-11"
                            onClick={() => onQuantityChange(item.key, -1)}
                            aria-label={`کم کردن تعداد ${item.name}`}
                          >
                            <Minus className="h-5 w-5" />
                          </Button>
                          <span
                            className="min-w-8 text-center text-lg font-bold"
                            aria-label={`تعداد ${formatNumber(item.quantity)}`}
                          >
                            {formatNumber(item.quantity)}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-11 w-11"
                            onClick={() => onQuantityChange(item.key, 1)}
                            aria-label={`زیاد کردن تعداد ${item.name}`}
                          >
                            <Plus className="h-5 w-5" />
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-11 w-11 text-destructive hover:text-destructive"
                          onClick={() => onRemove(item.key)}
                          aria-label={`حذف ${item.name}`}
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </div>
                    ) : null}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Button
        className="h-14 w-full text-lg"
        disabled={!canReview}
        onClick={onReview}
      >
        بررسی نهایی خرید
      </Button>
      {!canReview ? (
        <p className="text-center text-sm text-amber-800">
          ابتدا درباره شیر ناموجود تصمیم بگیرید.
        </p>
      ) : null}
    </div>
  );
}

function ShoppingSummary({
  items,
  total,
  onBack,
  onSubmit,
}: {
  items: ShoppingItem[];
  total: number;
  onBack: () => void;
  onSubmit: () => void;
}) {
  return (
    <div className="space-y-5">
      <Alert className="border-primary/25 bg-accent/60">
        <ShieldCheck className="h-5 w-5 text-primary" />
        <AlertTitle>همه چیز آماده تأیید شماست</AlertTitle>
        <AlertDescription className="mt-1 leading-6">
          تا دکمه ثبت سفارش را نزنید، خریدی انجام نمی‌شود.
        </AlertDescription>
      </Alert>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">خلاصه سفارش</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {items.map((item) => (
            <div key={item.key} className="flex justify-between gap-4">
              <span>
                {item.name}، {formatNumber(item.quantity)} عدد
              </span>
              <strong className="whitespace-nowrap">
                {formatMoney(item.price * item.quantity)}
              </strong>
            </div>
          ))}
          <Separator />
          <div className="flex justify-between text-lg">
            <strong>مبلغ نهایی</strong>
            <strong>{formatMoney(total)}</strong>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex gap-3">
            <Clock3 className="h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">زمان تحویل</p>
              <p className="mt-1 font-bold">امروز، بین ساعت ۷ تا ۸ عصر</p>
            </div>
          </div>
          <div className="flex gap-3">
            <MapPin className="h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">نشانی تحویل</p>
              <p className="mt-1 font-bold">خانه شما، تحویل جلوی در</p>
            </div>
          </div>
          <div className="flex gap-3">
            <WalletCards className="h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">روش پرداخت</p>
              <p className="mt-1 font-bold">پرداخت از کیف پول شما</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="space-y-3">
        <Button className="h-14 w-full text-lg" onClick={onSubmit}>
          سفارش را ثبت کن
        </Button>
        <Button
          variant="outline"
          className="h-12 w-full text-base"
          onClick={onBack}
        >
          می‌خواهم خرید را تغییر دهم
        </Button>
      </div>
    </div>
  );
}

function ShoppingSuccess({
  onHome,
  onCancel,
}: {
  onHome: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="space-y-5">
      <Card className="border-emerald-200">
        <CardHeader className="items-center text-center">
          <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <PackageCheck className="h-10 w-10" />
          </div>
          <CardTitle className="text-2xl">سفارش شما ثبت شد</CardTitle>
          <CardDescription className="text-base leading-7">
            خرید امروز بین ساعت ۷ تا ۸ عصر به خانه شما می‌رسد.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="bg-muted/60">
            <CheckCircle2 className="h-5 w-5 text-primary" />
            <AlertTitle>برای دفعه بعد آماده شد</AlertTitle>
            <AlertDescription className="mt-1 leading-6">
              دفعه بعد می‌توانید همین خرید را با یک انتخاب انجام دهید.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
      <Button className="h-14 w-full text-base" onClick={onHome}>
        بازگشت به پیشنهادها
      </Button>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="outline" className="h-12 w-full text-base">
            لغو این سفارش
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent dir="rtl" className="max-w-[calc(100%-2rem)]">
          <AlertDialogHeader className="text-right sm:text-right">
            <AlertDialogTitle>سفارش لغو شود؟</AlertDialogTitle>
            <AlertDialogDescription className="text-base leading-7">
              پس از لغو، مبلغی پرداخت نمی‌شود و می‌توانید دوباره سفارش دهید.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:flex-row-reverse">
            <AlertDialogAction
              className="text-destructive-foreground h-12 bg-destructive hover:bg-destructive/90"
              onClick={onCancel}
            >
              بله، لغو کن
            </AlertDialogAction>
            <AlertDialogCancel className="h-12">
              سفارش را نگه دار
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function MusicView({
  playing,
  songIndex,
  progress,
  onToggle,
  onPrevious,
  onNext,
}: {
  playing: boolean;
  songIndex: number;
  progress: number;
  onToggle: () => void;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const song = songs[songIndex];

  return (
    <div className="space-y-5">
      <Alert className="border-primary/25 bg-accent/60">
        <Clock3 className="h-5 w-5 text-primary" />
        <AlertTitle>پیشنهاد آشنا برای این ساعت</AlertTitle>
        <AlertDescription className="mt-1 leading-6">
          چون معمولاً عصرها این آهنگ‌ها را گوش می‌دهید.
        </AlertDescription>
      </Alert>

      <Card className="overflow-hidden">
        <CardContent className="px-6 pb-8 pt-8 text-center">
          <div className="mx-auto mb-7 flex h-40 w-40 items-center justify-center rounded-full border-8 border-secondary bg-primary text-primary-foreground shadow-sm sm:h-52 sm:w-52">
            <Music2 className="h-16 w-16" aria-hidden="true" />
          </div>
          <div aria-live="polite">
            <Badge variant="secondary" className="mb-3">
              {playing ? 'در حال پخش' : 'آماده پخش'}
            </Badge>
            <h2 className="text-3xl font-bold">{song.title}</h2>
            <p className="mt-2 text-lg text-muted-foreground">{song.artist}</p>
          </div>
          <Progress value={progress} className="mt-7 h-2" />
          <div className="mt-7 flex items-center justify-center gap-5">
            <Button
              variant="outline"
              size="icon"
              className="h-14 w-14 rounded-full"
              onClick={onPrevious}
              aria-label="آهنگ قبلی"
            >
              <SkipForward className="h-6 w-6" />
            </Button>
            <Button
              size="icon"
              className="h-20 w-20 rounded-full"
              onClick={onToggle}
              aria-label={playing ? 'توقف موسیقی' : 'پخش موسیقی'}
            >
              {playing ? (
                <Pause className="h-9 w-9" />
              ) : (
                <Play className="h-9 w-9" />
              )}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-14 w-14 rounded-full"
              onClick={onNext}
              aria-label="آهنگ بعدی"
            >
              <SkipBack className="h-6 w-6" />
            </Button>
          </div>
          <p className="mt-7 text-sm leading-6 text-muted-foreground">
            فهرست «آهنگ‌های موردعلاقه من» شامل {formatNumber(songs.length)} آهنگ
            آشناست.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function ActivityView({
  activities,
  onSelect,
}: {
  activities: Activity[];
  onSelect: (activity: Activity) => void;
}) {
  const icons = {
    ride: CarFront,
    shopping: ShoppingBasket,
    music: Music2,
  };

  return (
    <div className="space-y-5">
      <SectionHeading
        title="آیا کارم انجام شد؟"
        description="وضعیت کارهای اخیرتان اینجا روشن و قابل بررسی است."
      />
      <div className="space-y-3">
        {activities.map((activity) => {
          const Icon = icons[activity.type];
          const hasDetails = activity.type !== 'music';
          return (
            <Card key={activity.key}>
              <CardContent className="p-4">
                <div className="flex gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="font-bold leading-7">{activity.title}</p>
                      <StatusBadge status={activity.status} />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {activity.time}
                    </p>
                    {hasDetails ? (
                      <Button
                        variant="link"
                        className="mt-2 h-auto p-0 text-sm"
                        onClick={() => onSelect(activity)}
                      >
                        دیدن رسید و جزئیات
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                    ) : null}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function TrustedView({
  values,
  onEdit,
}: {
  values: Record<string, string>;
  onEdit: (choice: (typeof trustedChoices)[number]) => void;
}) {
  const icons = {
    places: MapPin,
    shopping: Store,
    music: ListMusic,
  };

  return (
    <div className="space-y-5">
      <SectionHeading
        title="انتخاب‌های آشنای شما"
        description="این اطلاعات کمک می‌کند پیشنهادهای آماده و قابل‌اعتماد ببینید."
      />

      <Card className="border-primary/30 bg-accent/50">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <Avatar className="h-14 w-14 border-2 border-background">
              <AvatarFallback className="bg-primary text-lg font-bold text-primary-foreground">
                م
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-lg font-bold">مریم</p>
                <Badge variant="secondary">دخترم</Badge>
              </div>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                مریم می‌تواند پیشنهادهای شما را آماده کند، اما هیچ کاری بدون
                تأیید شما انجام نمی‌شود.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {trustedChoices.map((choice) => {
          const Icon = icons[choice.key];
          return (
            <Card key={choice.key}>
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{choice.title}</p>
                    <p className="mt-2 text-base leading-7">
                      {values[choice.key]}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {choice.note}
                    </p>
                    <Button
                      variant="outline"
                      className="mt-4 h-11"
                      onClick={() => onEdit(choice)}
                    >
                      <Pencil className="h-4 w-4" />
                      تغییر این انتخاب
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Alert>
        <ShieldCheck className="h-5 w-5 text-primary" />
        <AlertTitle>تصمیم نهایی همیشه با شماست</AlertTitle>
        <AlertDescription className="mt-1 leading-6">
          شخص مورداعتماد فقط پیشنهاد را آماده می‌کند و نمی‌تواند پنهانی کاری
          انجام دهد.
        </AlertDescription>
      </Alert>
    </div>
  );
}

function OtherTasksSheet({
  onOpenSuggestion,
}: {
  onOpenSuggestion: (kind: (typeof suggestions)[number]['kind']) => void;
}) {
  const [open, setOpen] = useState(false);
  const items = [
    { kind: 'ride', label: 'ماشین می‌خواهم', icon: CarFront },
    { kind: 'shopping', label: 'خرید دارم', icon: ShoppingBasket },
    { kind: 'music', label: 'موسیقی می‌خواهم', icon: Headphones },
  ] as const;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="h-14 w-full text-base">
          <MoreHorizontal className="h-5 w-5" />
          کار دیگری دارم
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" dir="rtl" className="rounded-t-2xl">
        <SheetHeader className="text-right">
          <SheetTitle className="text-xl">چه کاری دارید؟</SheetTitle>
          <SheetDescription className="text-base">
            یکی از سه دسته آشنا را انتخاب کنید.
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-3 py-6">
          {items.map((item) => (
            <SheetClose asChild key={item.kind}>
              <Button
                variant="outline"
                className="h-14 justify-start text-base"
                onClick={() => onOpenSuggestion(item.kind)}
              >
                <item.icon className="h-5 w-5 text-primary" />
                {item.label}
              </Button>
            </SheetClose>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function HelpSheet({ className }: { className?: string }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          className={className}
          size={className?.includes('md:hidden') ? 'icon' : 'default'}
          aria-label="راهنما و کمک"
        >
          <CircleHelp className="h-5 w-5" />
          <span className={className?.includes('md:hidden') ? 'sr-only' : ''}>
            راهنما و کمک
          </span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" dir="rtl">
        <SheetHeader className="text-right">
          <SheetTitle className="text-xl">کمک می‌خواهید؟</SheetTitle>
          <SheetDescription className="text-base leading-7">
            هر کاری پیش از انجام، به‌طور روشن به شما نشان داده می‌شود.
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-3 py-6">
          <Button
            className="h-14 w-full justify-start text-base"
            onClick={() => toast.success('در حال تماس با مریم')}
          >
            <Users className="h-5 w-5" />
            تماس با مریم
          </Button>
          <Button
            variant="outline"
            className="h-14 w-full justify-start text-base"
            onClick={() =>
              toast(
                'راهنما: پیشنهاد را باز کنید، خلاصه را بخوانید و تأیید کنید.',
              )
            }
          >
            <CircleUserRound className="h-5 w-5" />
            راهنمای همین صفحه
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DemoSheet({
  unavailable,
  rideFailure,
  onUnavailableChange,
  onRideFailureChange,
  onReset,
  onSuccess,
}: {
  unavailable: boolean;
  rideFailure: boolean;
  onUnavailableChange: (value: boolean) => void;
  onRideFailureChange: (value: boolean) => void;
  onReset: () => void;
  onSuccess: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="secondary"
          size="icon"
          className="fixed bottom-24 left-4 z-20 h-11 w-11 rounded-full border shadow-md md:bottom-6"
          aria-label="باز کردن حالت آزمایشی"
        >
          <Settings2 className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" dir="rtl">
        <SheetHeader className="text-right">
          <SheetTitle>حالت آزمایشی</SheetTitle>
          <SheetDescription className="leading-6">
            برای پژوهشگر: وضعیت‌های نمونه را از اینجا کنترل کنید.
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-3 py-6">
          <Button
            variant={unavailable ? 'secondary' : 'outline'}
            className="h-12 w-full justify-between"
            onClick={() => onUnavailableChange(!unavailable)}
          >
            شبیه‌سازی کالای ناموجود
            {unavailable ? <Check className="h-5 w-5" /> : null}
          </Button>
          <Button
            variant={rideFailure ? 'secondary' : 'outline'}
            className="h-12 w-full justify-between"
            onClick={() => onRideFailureChange(!rideFailure)}
          >
            لغو شدن راننده بعدی
            {rideFailure ? <Check className="h-5 w-5" /> : null}
          </Button>
          <Button
            variant="outline"
            className="h-12 w-full justify-start"
            onClick={() => {
              onSuccess();
              setOpen(false);
            }}
          >
            <CheckCircle2 className="h-5 w-5" />
            شبیه‌سازی موفقیت
          </Button>
          <Separator />
          <Button
            variant="outline"
            className="h-12 w-full justify-start"
            onClick={() => {
              onReset();
              setOpen(false);
            }}
          >
            <RotateCcw className="h-5 w-5" />
            بازگشت به حالت اول
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function ActivityDetails({
  activity,
  onOpenChange,
}: {
  activity: Activity | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(activity)} onOpenChange={onOpenChange}>
      <DialogContent
        dir="rtl"
        className="max-w-[calc(100%-2rem)] text-right sm:max-w-md"
      >
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <ReceiptText className="h-5 w-5 text-primary" />
            رسید کار
          </DialogTitle>
          <DialogDescription className="text-base leading-7">
            {activity?.title}
          </DialogDescription>
        </DialogHeader>
        {activity ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">وضعیت</span>
              <StatusBadge status={activity.status} />
            </div>
            <Separator />
            <div className="flex items-start justify-between gap-4">
              <span className="text-muted-foreground">زمان</span>
              <strong>{activity.time}</strong>
            </div>
            {activity.detail ? (
              <div className="flex items-start justify-between gap-4">
                <span className="text-muted-foreground">جزئیات</span>
                <strong className="text-left">{activity.detail}</strong>
              </div>
            ) : null}
            <Alert className="bg-muted/60">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <AlertDescription>
                این رسید نشان می‌دهد درخواست شما ثبت و پیگیری شده است.
              </AlertDescription>
            </Alert>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function EditTrustedChoice({
  choice,
  value,
  onSave,
  onOpenChange,
}: {
  choice: (typeof trustedChoices)[number] | null;
  value: string;
  onSave: (value: string) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  return (
    <Dialog open={Boolean(choice)} onOpenChange={onOpenChange}>
      <DialogContent
        dir="rtl"
        className="max-w-[calc(100%-2rem)] text-right sm:max-w-md"
      >
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle className="text-xl">تغییر {choice?.title}</DialogTitle>
          <DialogDescription className="text-base leading-7">
            این تغییر فقط روی پیشنهادهای بعدی اثر می‌گذارد.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <label htmlFor="trusted-value" className="font-bold">
            انتخاب‌های ذخیره‌شده
          </label>
          <Input
            id="trusted-value"
            className="h-12 text-base"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
        </div>
        <DialogFooter className="gap-2 sm:flex-row-reverse">
          <Button
            className="h-12"
            onClick={() => {
              onSave(draft);
              toast.success('تغییر شما ذخیره شد');
              onOpenChange(false);
            }}
          >
            ذخیره تغییر
          </Button>
          <Button
            variant="outline"
            className="h-12"
            onClick={() => onOpenChange(false)}
          >
            منصرف شدم
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
