import { usePreview } from '../app/dashboard/PreviewContext';

export function useSubscription() {
    const { data } = usePreview();
    const isPro = data?.plan === 'pro';

    return { isPro, loading: false };
}
