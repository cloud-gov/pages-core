import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import federalist from '@util/federalistApi';

export const atuPackageQueryKey = (siteId) => ['siteAtuPackage', siteId];
export const atuPackagePreviewQueryKey = (siteId) => ['siteAtuPackagePreview', siteId];

export function useSiteAtuPackage(siteId) {
  const queryClient = useQueryClient();

  const { data, isPending, error } = useQuery({
    queryKey: atuPackageQueryKey(siteId),
    queryFn: () => federalist.fetchSiteAtuPackage(siteId),
    enabled: !!siteId,
  });

  const { mutateAsync, isPending: isSaving } = useMutation({
    mutationFn: (packageData) => federalist.saveSiteAtuPackage(siteId, packageData),
    onSuccess: (saved) => {
      queryClient.setQueryData(atuPackageQueryKey(siteId), saved);
      queryClient.invalidateQueries({ queryKey: atuPackagePreviewQueryKey(siteId) });
    },
  });

  return {
    atuPackage: data,
    isPending,
    error,
    save: mutateAsync,
    isSaving,
  };
}

export function useSiteAtuPackagePreview(siteId) {
  const { data, isPending, error } = useQuery({
    queryKey: atuPackagePreviewQueryKey(siteId),
    queryFn: () => federalist.fetchSiteAtuPackagePreview(siteId),
    enabled: !!siteId,
  });

  return {
    html: data?.html,
    isPending,
    error,
  };
}
