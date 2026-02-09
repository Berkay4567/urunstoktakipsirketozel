import React, { useEffect, useState } from "react";
import "./App.css"; // CSS burada olsun

const Silinenler = ({ show, onClose }) => {
  const [veriler, setVeriler] = useState([]);

  useEffect(() => {
    if (!show) return;

    fetch('http://localhost/fernas-api/getDeletedProducts.php')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setVeriler(data.deletedProducts);
        }
      })
      .catch(error => {
        console.error("Veri çekme hatası:", error);
      });

  }, [show]);

  if (!show) return null;

  return (
<div
  className="popup-overlay"
  onClick={onClose}   // 👈 arkaya tıklayınca kapat
>
  <div
    className="popup-content"
    onClick={(e) => e.stopPropagation()} // 👈 içeriğe tıklamayı engelle
  >
    <button onClick={onClose} className="popup-close">×</button>

    <h2 className="popup-title">Silinen Ürünler</h2>

    <table className="popup-table">
      <thead>
        <tr>
          <th>Ürün</th>
          <th>Adet</th>
          <th>Kategori</th>
          <th>Silen Kişi</th>
          <th>Neden</th>
          <th>Tarih</th>
        </tr>
      </thead>
      <tbody>
        {veriler.length === 0 ? (
          <tr>
            <td colSpan="6">Silinen ürün bulunmamaktadır.</td>
          </tr>
        ) : (
          veriler.map((item) => (
            <tr key={item.id}>
              <td>{item.urun}</td>
              <td>{item.adet}</td>
              <td>{item.kategori}</td>
              <td>{item.silen_kisi}</td>
              <td>{item.neden}</td>
              <td>
                {new Date(item.silinme_tarihi).toLocaleString("tr-TR")}
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
</div>

  );
};

export default Silinenler;
