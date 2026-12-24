import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../i18n';

export default function NotFoundPage() {
  const { t, language } = useTranslation();
  const ar = language === 'ar';
  const title = ar ? 'هذه الصفحة غير موجودة' : 'This page does not exist';
  useEffect(() => { document.title = title; }, [title]);
  return (
    <div className="container-narrow py-24 text-center md:py-32">
      <h1 className="text-[2rem] font-semibold leading-tight md:text-5xl">{title}</h1>
      <p className="mx-auto mt-4 max-w-md text-[17px] leading-relaxed text-ink-600">
        {ar ? 'ربما تغيّر الرابط أو كُتب بشكل خاطئ.' : 'The link may have changed, or it was typed incorrectly.'}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">{t('common.backToHome')}</Link>
        <Link to="/recipes" className="btn-outline">{ar ? 'تصفح الوصفات' : 'Browse recipes'}</Link>
      </div>
    </div>
  );
}
