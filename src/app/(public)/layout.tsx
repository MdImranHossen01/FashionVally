import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Marquee } from '@/components/layout/Marquee';
import { getCachedSettings, getCachedCategories, getCachedBrands } from '@/lib/data-fetching';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { MobileBottomNavbar } from '@/components/layout/MobileBottomNavbar';
import SubscriptionBlocker from '../components/SubscriptionBlocker';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {

  let settings = null;
  let initialCategories: any[] = [];
  let initialBrands: any[] = [];
  try {
    const [fetchedSettings, fetchedCats, fetchedBrands] = await Promise.all([
      getCachedSettings(),
      getCachedCategories(),
      getCachedBrands(),
    ]);
    settings = fetchedSettings;
    initialCategories = fetchedCats || [];
    initialBrands = fetchedBrands || [];
  } catch (error) {
    console.error('Failed to fetch settings/categories/brands:', error);
  }

  const sub = settings?.saasSubscription;
  const isExpired = sub ? (sub.status !== 'Active' || (sub.expiryDate && new Date(sub.expiryDate).getTime() < Date.now())) : false;
  const storeName = settings?.brandName || process.env.NEXT_PUBLIC_STORE_NAME || 'Store';

  const marqueeText = settings?.marqueeText !== undefined
    ? settings.marqueeText
    : `Welcome to ${settings?.brandName || process.env.NEXT_PUBLIC_STORE_NAME || 'our store'}! Free shipping available.`;
  const ui = {
    layout: settings?.uiTemplates?.layout || 'v1',
    navbar: settings?.uiTemplates?.navbar || 'v1',
    footer: settings?.uiTemplates?.footer || 'v1',
  };

  const isAsmiShell = ui.layout === 'asmi' || ui.navbar === 'asmi';

  return (
    <>
      {isExpired && <SubscriptionBlocker brandName={storeName} />}
      {!isAsmiShell && <Marquee marqueeText={marqueeText} />}
      <Navbar style={ui.navbar} initialCategories={initialCategories} initialBrands={initialBrands} />
      <div
        className={
          isAsmiShell
            ? 'flex-1 flex flex-col pt-[100px] lg:pt-[77px] lg:pl-[230px] [[data-asmi-sidebar=closed]_&]:lg:pl-0 transition-[padding] duration-200'
            : 'flex-1 flex flex-col'
        }
      >
        <main className="flex-1">{children}</main>
        <div className={isAsmiShell ? 'pb-16 lg:pb-0' : 'pb-16 md:pb-0'}>
          <Footer style={ui.footer} />
        </div>
      </div>
      <ScrollToTop />
      {!isAsmiShell && <MobileBottomNavbar />}
    </>
  );
}

