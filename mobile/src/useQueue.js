import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';

import { ambilDaftarAntrean, buatAntrean } from './api/queueApi.js';
import { findQueue } from './queue.js';
import { muatNomorSaya, simpanNomorSaya } from './storage.js';

const KonteksAntrean = createContext(null);

export function PenyediaAntrean({ children }) {
  const nilai = useNilaiAntrean();

  return (
    <KonteksAntrean.Provider value={nilai}>
      {children}
    </KonteksAntrean.Provider>
  );
}

export function useQueue() {
  const nilai = useContext(KonteksAntrean);

  if (!nilai) {
    throw new Error('useQueue harus dipakai di dalam <PenyediaAntrean>.');
  }

  return nilai;
}

function useNilaiAntrean() {
  const [muatan, setMuatan] = useState({
    status: 'memuat',
    antrean: [],
    galat: null,
  });

  const [pesan, setPesan] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [idSaya, setIdSaya] = useState(null);
  const [nomorSayaSiap, setNomorSayaSiap] = useState(false);

  useEffect(() => {
    let masihDipakai = true;

    muatNomorSaya().then((id) => {
      if (!masihDipakai) return;

      setIdSaya(id);
      setNomorSayaSiap(true);
    });

    return () => {
      masihDipakai = false;
    };
  }, []);

  const muatUlang = useCallback(async () => {
    setMuatan((sebelum) => ({
      ...sebelum,
      status: 'memuat',
    }));

    try {
      const antrean = await ambilDaftarAntrean();

      setMuatan({
        status: 'siap',
        antrean,
        galat: null,
      });
    } catch (galat) {
      setMuatan({
        status: 'galat',
        antrean: [],
        galat,
      });
    }
  }, []);

  useEffect(() => {
    muatUlang();
  }, [muatUlang]);

  const ingatNomor = useCallback(async (id) => {
    setIdSaya(id);
    await simpanNomorSaya(id);
  }, []);

  const ambilNomor = useCallback(async () => {
    setSibuk(true);
    setPesan('');

    try {
      const antreanBaru = await buatAntrean();

      await ingatNomor(antreanBaru.id);
      await muatUlang();

      return antreanBaru;
    } catch (galat) {
      setPesan(galat.message);
      return null;
    } finally {
      setSibuk(false);
    }
  }, [ingatNomor, muatUlang]);

  const antreanSaya = findQueue(muatan.antrean, idSaya);

const nomorSaya =
  antreanSaya && antreanSaya.status !== 'COMPLETED'
    ? antreanSaya
    : null;
    
  return {
    ...muatan,
    pesan,
    sibuk,
    idSaya,
    nomorSayaSiap,
    nomorSaya,
    muatUlang,
    ambilNomor,
    ingatNomor,
  };
}
