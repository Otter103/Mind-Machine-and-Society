import React, { createContext, useContext, useState } from 'react';

type MediaAsset = {
  dataUrl: string;
  name?: string;
};

type MediaMap = Record<string, MediaAsset>;

type MediaStoreContextType = {
  assets: MediaMap;
  importMediaMap: (media: MediaMap) => Promise<void>;
  getAssetUrl: (id?: string) => string;
  uploadImage: (file: File) => Promise<{ id: string }>;
};

const MediaStoreContext = createContext<MediaStoreContextType>({
  assets: {},
  importMediaMap: async () => {},
  getAssetUrl: () => '',
  uploadImage: async () => ({ id: '' }),
});

export function MediaStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [assets, setAssets] = useState<MediaMap>({});

  const importMediaMap = async (media: MediaMap) => {
    setAssets((prev) => ({
      ...prev,
      ...media,
    }));
  };

  const getAssetUrl = (id?: string) => {
    if (!id) return '';
    return assets[id]?.dataUrl ?? '';
  };

  const uploadImage = async (
    file: File,
  ): Promise<{ id: string }> => {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const id = `img-${crypto.randomUUID()}`;

    setAssets((prev) => ({
      ...prev,
      [id]: {
        dataUrl,
        name: file.name,
      },
    }));

    return { id };
  };

  return (
    <MediaStoreContext.Provider
      value={{
        assets,
        importMediaMap,
        getAssetUrl,
        uploadImage,
      }}
    >
      {children}
    </MediaStoreContext.Provider>
  );
}

export function useMediaStore() {
  return useContext(MediaStoreContext);
}