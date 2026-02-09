import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";
import logo from './logo.jpeg';
import { useLogin } from './LoginContext';
import ToggleDarkModeButton from './ToggleDarkModeButton';
import Silinenler from "./Silinenler";
import IslemKayitlariModal from "./IslemKayitlariModal";
document.body.style.fontFamily = "'Inter', sans-serif";

const API_URL = "http://172.45.44.4/fernas-api/index.php";


const LOCALSTORAGE_KEY_KATEGORILER = "fernas_kategoriler";
const LOCALSTORAGE_KEY_AKTIF_KATEGORI = "fernas_aktifKategori";

const MainApp = () => {
    const { user, logout } = useLogin();
    const [stoklar, setStoklar] = useState([]);
    const [aktifSayfa, setAktifSayfa] = React.useState("stok");
    const [arama, setArama] = useState("");
    const [kritikPopupAcik, setKritikPopupAcik] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [modalAcik, setModalAcik] = useState(false);
    const kritikStokEşiği = 5;

    const [kategoriler, setKategoriler] = useState(() => {
        const kayitli = localStorage.getItem(LOCALSTORAGE_KEY_KATEGORILER);
        return kayitli
            ? JSON.parse(kayitli)
            : ["Krem Dolap", "Demir Dolap", "Demir Raf 1", "Demir Raf 2"];
    });
    const [urunler, setUrunler] = useState([]);
    const [aktifKategori, setAktifKategori] = useState(() => {
        const kayitli = localStorage.getItem(LOCALSTORAGE_KEY_AKTIF_KATEGORI);
        if (kayitli) return kayitli;
        return kategoriler[0];
    });
    const azalanStoklar = stoklar.filter((stok) => stok.adet <= kritikStokEşiği);
    // Component mount olduğunda hem stokları hem kategorileri API'den çek
    useEffect(() => {
        kategorileriGetir();
        stoklariGetir();
    }, []);

    useEffect(() => {
        localStorage.setItem(
            LOCALSTORAGE_KEY_KATEGORILER,
            JSON.stringify(kategoriler)
        );
    }, [kategoriler]);

    useEffect(() => {
        localStorage.setItem(LOCALSTORAGE_KEY_AKTIF_KATEGORI, aktifKategori);
    }, [aktifKategori]);
    const fetchProducts = async () => {
        const res = await fetch("http://localhost/fernas-api/index.php?action=getAll");
        const data = await res.json();
        setUrunler(data);
    };

    useEffect(() => {
        fetchProducts();
    }, []);
    const stoklariGetir = async () => {
        try {
            const response = await axios.get(API_URL);
            setStoklar(response.data);
        } catch (error) {
            console.error("Stokları getirme hatası:", error);
        }
    };
    // const yedekAl = () => {
    //     window.open("http://172.45.44.4/fernsa-api/export.php", "_blank");
    // };
const stokEkle = async () => {
  if (!aktifKategori) {
    alert("Lütfen önce bir kategori seçin.");
    return;
  }

  const urun = prompt("Ürün adı girin:");
  const adet = prompt("Adet girin:");
  if (!urun || !adet) return;

  try {
    await axios.post(API_URL, {
      action: "create",
      urun,
      adet: parseInt(adet),
      kategori: aktifKategori, // artık garanti dolu
    });

    await stoklariGetir();
  } catch (error) {
    console.error("Ekleme hatası:", error);
  }
};

    const handleDelete = async (urun) => {
        const neden = prompt("Bu ürünü neden silmek istiyorsunuz?");
        if (!neden) return;

        const kisi = user?.username || user?.email || "Bilinmiyor";

        try {
            const response = await fetch("http://localhost/fernas-api/deleteProduct.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: urun.id,
                    urun: urun.urun,
                    adet: urun.adet,
                    kategori: urun.kategori,
                    kisi,
                    neden,
                }),
            });

            const data = await response.json();
            if (data.success) {
                alert("Ürün başarıyla silindi.");
                // Burada stokları yeniden yükle veya state güncelle
                stoklariGetir(); // örnek, senin fonksiyonuna göre değişebilir
            } else {
                alert("Silme işlemi başarısız: " + data.message);
            }
        } catch (error) {
            alert("Sunucuya bağlanırken hata oluştu: " + error.message);
        }
    };


    const stokSil = async (id) => {
        if (window.confirm("Bu ürünü silmek istediğinizden emin misiniz?")) {
            try {
                await axios.post(API_URL, {
                    action: "delete",
                    id,
                });
                setStoklar(stoklar.filter((stok) => stok.id !== id));
            } catch (error) {
                console.error("Silme hatası:", error);
            }
        }
    };


    // const stokDuzenle = async (id) => {
    //     const stok = stoklar.find(s => s.id === id);
    //     const yeniUrun = prompt("Yeni ürün adı:", stok.urun);
    //     const yeniAdet = prompt("Yeni adet:", stok.adet);
    //     const kullanici = localStorage.getItem("kullanici") || "Bilinmiyor";

    //     if (yeniUrun && yeniAdet) {
    //         try {
    //             const response = await axios.post(API_URL, {
    //                 action: "update",
    //                 id: id,
    //                 urun: yeniUrun,
    //                 adet: parseInt(yeniAdet),
    //                 kategori: aktifKategori,
    //                 kullanici: kullanici,
    //             }, {
    //                 headers: { "Content-Type": "application/json" }
    //             });

    //             const data = response.data;
    //             console.log("Gelen cevap:", data);

    //             if (data.success) {
    //                 const guncellenmis = stoklar.map(s =>
    //                     s.id === id ? { ...s, urun: yeniUrun, adet: parseInt(yeniAdet) } : s
    //                 );
    //                 setStoklar(guncellenmis);
    //                 alert(data.message || "Güncelleme başarılı.");
    //             } else {
    //                 alert("Güncelleme başarısız: " + (data.message || "Bilinmeyen hata"));
    //             }
    //         } catch (error) {
    //             console.error("Güncelleme hatası:", error.response?.data || error.message);
    //             alert("Sunucuya bağlanırken hata oluştu: " + (error.response?.data?.message || error.message));
    //         }
    //     }
    // };

    // const stokDuzenle = async (id) => {
    //     const stok = stoklar.find((s) => s.id === id);
    //     const yeniUrun = prompt("Yeni ürün adı:", stok.urun);
    //     const yeniAdet = prompt("Yeni adet:", stok.adet);
    //     const kullanici = localStorage.getItem("kullanici") || "Bilinmiyor";

    //     if (yeniUrun && yeniAdet) {
    //         try {
    //             const response = await axios.post(API_URL, {
    //                 action: "update",
    //                 id,
    //                 urun: yeniUrun,
    //                 adet: parseInt(yeniAdet),
    //                 kategori: aktifKategori,
    //                 kullanici: kullanici,
    //             });

    //             if (response.data.success) {
    //                 const guncellenmis = stoklar.map((s) =>
    //                     s.id === id ? { ...s, urun: yeniUrun, adet: parseInt(yeniAdet) } : s
    //                 );
    //                 setStoklar(guncellenmis);
    //                 alert("Güncelleme başarılı.");
    //             } else {
    //                 alert("Güncelleme başarısız: " + response.data.message);
    //             }
    //         } catch (error) {
    //             console.error("Güncelleme hatası:", error);
    //             alert("Sunucu hatası: " + error.message);
    //         }
    //     }
    // };



    const stokDuzenle = async (id) => {
        const stok = stoklar.find((s) => s.id === id);
        const yeniUrun = prompt("Yeni ürün adı:", stok.urun);
        const yeniAdet = prompt("Yeni adet:", stok.adet);
        const kullanici = user?.username || user?.email || "Bilinmiyor";

        if (yeniUrun && yeniAdet) {
            try {
                await axios.post("http://localhost/fernas-api/update.php", {
                    action: "update",
                    id,
                    urun: yeniUrun,
                    adet: parseInt(yeniAdet),
                    kategori: aktifKategori,
                    kullanici
                }, {
                    headers: {
                        "Content-Type": "application/json"
                    }
                });
                const guncellenmis = stoklar.map((s) =>
                    s.id === id ? { ...s, urun: yeniUrun, adet: parseInt(yeniAdet) } : s
                );
                setStoklar(guncellenmis);
            } catch (error) {
                console.error("Güncelleme hatası:", error);
            }
        }
    };
    // const stokDuzenle = async (id) => {
    //     const stok = stoklar.find((s) => s.id === id);
    //     const yeniUrun = prompt("Yeni ürün adı:", stok.urun);
    //     const yeniAdet = prompt("Yeni adet:", stok.adet);
    //     const kullanici = localStorage.getItem("kullanici") || "admin"; // veya başka yerden alınıyorsa

    //     if (yeniUrun && yeniAdet) {
    //         try {
    //             await axios.post("http://localhost/fernas-api/update.php", {
    //                 action: "update",
    //                 id,
    //                 urun: yeniUrun,
    //                 adet: parseInt(yeniAdet),
    //                 kategori: aktifKategori,
    //                 kullanici
    //             }, {
    //                 headers: {
    //                     "Content-Type": "application/json"
    //                 }
    //             });
    //             const guncellenmis = stoklar.map((s) =>
    //                 s.id === id ? { ...s, urun: yeniUrun, adet: parseInt(yeniAdet) } : s
    //             );
    //             setStoklar(guncellenmis);
    //         } catch (error) {
    //             console.error("Güncelleme hatası:", error);
    //         }
    //     }
    // };




    const kategorileriGetir = async () => {
        try {
            const response = await axios.get(API_URL, {
                params: { action: "getCategories" }
            });

            if (response.data && Array.isArray(response.data)) {
                const kategoriIsimleri = response.data.map(k =>
                    typeof k === 'string' ? k : k.kategori
                );

                const benzersizKategoriler = [...new Set(kategoriIsimleri)].filter(
                    k => typeof k === "string" && k.trim() !== ""
                );

                setKategoriler(benzersizKategoriler);

                if (!benzersizKategoriler.includes(aktifKategori)) {
                    setAktifKategori(benzersizKategoriler[0] || "");
                }
            }
        } catch (error) {
            console.error("Kategorileri getirme hatası:", error);
        }
    };

const kategoriEkle = async () => {
  const yeniKategori = prompt("Yeni kategori adı girin:");
  if (!yeniKategori || kategoriler.includes(yeniKategori)) {
    alert("Bu kategori zaten mevcut!");
    return;
  }

  try {
    await axios.post(API_URL, {
      action: "addCategory",
      yeniKategori,
    });

    // STATE'İ ELLE GÜNCELLE
    setKategoriler(prev => [...prev, yeniKategori]);
    setAktifKategori(yeniKategori); // 🔥 GARANTİ

  } catch (error) {
    console.error("Kategori ekleme hatası:", error);
  }
};

    const kategoriDuzenle = async (kategori) => {
        const secenek = prompt(
            `"${kategori}" kategorisi için işlem seçin: \n1 - Yeniden adlandır \n2 - Sil`
        );

        if (secenek === "1") {
            const yeniAd = prompt("Yeni kategori adı:", kategori);
            if (yeniAd && !kategoriler.includes(yeniAd)) {
                try {
                    await axios.post(API_URL, {
                        action: "renameCategory",
                        eskiKategori: kategori,
                        yeniKategori: yeniAd,
                    });

                    const yeniKategoriler = kategoriler.map((k) =>
                        k === kategori ? yeniAd : k
                    );
                    setKategoriler(yeniKategoriler);

                    setStoklar(
                        stoklar.map((s) =>
                            s.kategori === kategori ? { ...s, kategori: yeniAd } : s
                        )
                    );

                    if (aktifKategori === kategori) {
                        setAktifKategori(yeniAd);
                    }
                } catch (error) {
                    console.error("Kategori güncelleme hatası:", error);
                }
            } else if (kategoriler.includes(yeniAd)) {
                alert("Bu isimde zaten bir kategori var.");
            }
        } else if (secenek === "2") {
            const stokSayisi = stoklar.filter((s) => s.kategori === kategori).length;
            const onay = window.confirm(
                `"${kategori}" kategorisini silmek istiyor musunuz?\n` +
                `${stokSayisi} ürün bu kategoride yer alıyor.`
            );
            if (onay) {
                try {
                    await axios.post(API_URL, {
                        action: "deleteCategory",
                        silKategori: kategori,
                    });

                    const yeniKategoriler = kategoriler.filter((k) => k !== kategori);
                    setKategoriler(yeniKategoriler);
                    setStoklar(stoklar.filter((s) => s.kategori !== kategori));
                    if (aktifKategori === kategori) {
                        setAktifKategori(yeniKategoriler[0] || "");
                    }
                } catch (error) {
                    console.error("Kategori silme hatası:", error);
                }
            }
        }
    };

    const filtrelenmisStoklar = stoklar.filter((stok) =>
        stok.urun.toLowerCase().includes(arama.toLowerCase()) &&
        (arama ? true : stok.kategori === aktifKategori)
    );

    return (
        <div className="container">
            <div className="web-actions">
                <ToggleDarkModeButton />
                <button className="action-button yedek" onClick={() => window.open("http://172.45.44.4/fernas-api/export.php", "_blank")}>
                    {/* 📥 Yedek Al (Excel) */}
                    📥
                </button>

                <div>
                    <button className="action-button" onClick={() => setModalAcik(true)}>İşlem Kayıtlarını Gör</button>
                    {modalAcik && <IslemKayitlariModal onClose={() => setModalAcik(false)} />}
                </div>
                                <button className="action-button" onClick={logout}>
                    Çıkış Yap
                </button>
            </div>
            <div className="header">
                <img src={logo} alt="Logo"  class="site-logo"/>
                <h1 className="title">Elektrik Birimi</h1>



                <div className="mobile-actions">
                    <ToggleDarkModeButton />
                    <button className="action-button logout" onClick={logout}>
                        X
                    </button>
                </div>
                <input
                    className="search-input"
                    type="text"
                    placeholder="Ürün ara..."
                    value={arama}
                    onChange={(e) => setArama(e.target.value)}
                />


            </div>

            <div className="actions">
                {user?.role === 'admin' && (
                    <>
                        <div className="tabs">
                            {kategoriler.map((kategori) => (
                                <div key={kategori} className="tab-wrapper">
                                    <button
                                        className={`tab-button ${kategori === aktifKategori ? "active" : ""}`}
                                        onClick={() => setAktifKategori(kategori)}
                                    >
                                        {kategori}
                                    </button>
                                    <button
                                        className="tab-edit"
                                        title="Kategori ayarları"
                                        onClick={() => kategoriDuzenle(kategori)}
                                    >
                                        ⚙
                                    </button>
                                </div>
                            ))}
                            <button className="tab-button add-tab" onClick={kategoriEkle}>
                                ＋
                            </button>
                        </div>
                    </>
                )}

                {user?.role === 'user' && (
                    <>
                        <div className="tabs">
                            {kategoriler.map((kategori) => (
                                <div key={kategori} className="tab-wrapper">
                                    <button
                                        className={`tab-button ${kategori === aktifKategori ? "active" : ""}`}
                                        onClick={() => setAktifKategori(kategori)}
                                    >
                                        {kategori}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            <button className="add-button" onClick={stokEkle}>
                Ürün Ekle
            </button>

            <table className="stok-table">
                <thead>
                    <tr>
                        <th>Ürün</th>
                        <th>Adet</th>
                        <th>Kategori</th>
                        <th>İşlem</th>
                    </tr>
                </thead>
                <tbody>
                    {filtrelenmisStoklar.map((stok) => (
                        <tr key={stok.id}>
                            <td>{stok.urun}</td>
                            <td>{stok.adet}</td>
                            <td>{stok.kategori}</td>
                            <td>
                                <button
                                    className="action-button"
                                    onClick={() => stokDuzenle(stok.id)}
                                >
                                    Düzenle
                                </button>
                                {user?.role === 'admin' && (
                                    <button
                                        className="action-button delete"
                                        onClick={() => handleDelete(stok)}
                                    >
                                        Sil
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="down-buttons">
                <div className="p-6">
                    <button
                        onClick={() => setShowModal(true)}
                        className="action-button delete-buton"
                    >
                        Silinen Ürünleri Gör
                    </button>

                    <Silinenler show={showModal} onClose={() => setShowModal(false)} />
                </div>
                <button className="action-button kritik-buton" onClick={() => setKritikPopupAcik(true)}>
                    ⚠ Kritik Ürünler ({azalanStoklar.length})
                </button>
                {kritikPopupAcik && (
                    <div className="popup-arkaplan" onClick={() => setKritikPopupAcik(false)}>
                        <div className="popup-icerik"  onClick={(e) => e.stopPropagation()} >
                            <h2>⚠ Kritik Stoklar</h2>
                            <table className="popup-table">
                                <thead>
                                    <tr>
                                        <th>Ürün</th>
                                        <th>Adet</th>
                                        <th>Kategori</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {azalanStoklar.map((stok) => (
                                        <tr key={stok.id}>
                                            <td>{stok.urun}</td>
                                            <td>{stok.adet}</td>
                                            <td>{stok.kategori}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div style={{ textAlign: "right", marginTop: "1rem" }}>
                                <button className="action-button" onClick={() => setKritikPopupAcik(false)}>
                                    Kapat
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>


            <footer className="footer">
                <p className="developed-by">
                    Fernas için geliştirildi.
                </p>
            </footer>
        </div>
    );
};

export default MainApp;
