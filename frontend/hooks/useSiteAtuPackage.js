import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import federalist from '@util/federalistApi';

export function useSiteAtuPackage(siteId) {
  const queryClient = useQueryClient();

  const { data, isPending, error } = useQuery({
    queryKey: ['siteAtuPackage', siteId],
    queryFn: () => federalist.fetchSiteAtuPackage(siteId),
    enabled: !!siteId,
    retry: false,
  });

  const { mutateAsync, isPending: isSaving } = useMutation({
    mutationFn: (packageData) => federalist.saveSiteAtuPackage(siteId, packageData),
    onSuccess: (saved) => {
      queryClient.setQueryData(['siteAtuPackage', siteId], saved);
      queryClient.invalidateQueries({ queryKey: ['siteAtuPackagePreview', siteId] });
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
    queryKey: ['siteAtuPackagePreview', siteId],
    queryFn: () => federalist.fetchSiteAtuPackagePreview(siteId),
    enabled: !!siteId,
    retry: false,
  });

  return {
    html: data?.html,
    isPending,
    error,
  };
}
