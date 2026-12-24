import { useState, useCallback } from 'react';

import {
  muatSesi,
  simpanSesi,
  hapusSesi,
} from './storage.js';

import { masukPetugas } from './api/queueApi.js';

export function useAuth() {
  const [sesi, setSesi] = useState(muatSesi);

  const login = useCallback(async (email, password) => {
    const hasil = await masukPetugas(email, password);

    simpanSesi(hasil.token, hasil.user);

    const sesiBaru = {
      token: hasil.token,
      user: hasil.user,
    };

    setSesi(sesiBaru);

    return hasil.user;
  }, []);

  const logout = useCallback(() => {
    hapusSesi();
    setSesi(null);
  }, []);

  return {
    sesi,
    user: sesi?.user ?? null,
    token: sesi?.token ?? null,
    sudahLogin: Boolean(sesi?.token && sesi?.user),
    login,
    logout,
  };
}