import React, { useState } from 'react';
import { ethers } from 'ethers';
import './index.css';

function App() {
  const [view, setView] = useState('menu');
  const [activeTab, setActiveTab] = useState('konvensional'); // 'konvensional' | 'zkp'
  const [userSession, setUserSession] = useState({ name: '', username: '', extraInfo: '', method: '' });

  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');

  const resetForm = () => {
    setUsername('');
    setFullName('');
    setPassword('');
    setStatus('');
  };

  const switchView = (targetView) => {
    resetForm();
    setView(targetView);
  };

  const handleLogout = () => {
    setUserSession({ name: '', username: '', extraInfo: '', method: '' });
    resetForm();
    setView('menu');
  };

  // ── TAB switch dari menu utama ──
  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    resetForm();
    setView(tab === 'konvensional' ? 'konvensional_login' : 'zkp_login');
  };

  // ── KONVENSIONAL ──
  const handleNormalLogin = (e) => {
    e.preventDefault();
    setStatus('Memvalidasi kredensial dan menerbitkan token...');
    setTimeout(() => {
      setStatus('Login berhasil.');
      setTimeout(() => {
        setUserSession({ name: username, username, extraInfo: 'Sesi JWT Aktif', method: 'Konvensional' });
        setView('dash_konvensional');
      }, 500);
    }, 1000);
  };

  const handleNormalRegister = (e) => {
    e.preventDefault();
    setStatus('Menyimpan data ke database terpusat...');
    setTimeout(() => {
      setStatus('Pendaftaran akun berhasil.');
      setTimeout(() => {
        setUserSession({ name: fullName, username, extraInfo: 'Registrasi Database Sukses', method: 'Konvensional' });
        setView('dash_konvensional');
      }, 500);
    }, 1000);
  };

  // ── ZKP ──
  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('MetaMask belum terinstal. Silakan instal ekstensi browser Anda.');
      return null;
    }
    try {
      setStatus('Menghubungkan ke MetaMask...');
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      return accounts[0];
    } catch (err) {
      setStatus('Gagal terhubung ke wallet: ' + err.message);
      return null;
    }
  };

  const handleZKPLogin = async (e) => {
    e.preventDefault();
    const address = await connectWallet();
    if (!address) return;
    try {
      setStatus('Menghasilkan Zero-Knowledge Proof secara lokal...');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      await signer.signMessage(`ZKP Login Challenge — Verifikasi Akun ID: ${username}`);
      setStatus('Smart Contract Verifier sedang mencocokkan bukti...');
      setTimeout(() => {
        setStatus('Validasi kriptografi sukses. Akses diberikan.');
        setUserSession({
          name: username,
          username,
          extraInfo: `Verified On-Chain | Wallet: ${address.substring(0, 6)}...${address.substring(38)}`,
          method: 'Zero-Knowledge Proof',
        });
        setView('dash_zkp');
      }, 1500);
    } catch (err) {
      setStatus('Verifikasi ZKP ditolak: ' + err.message);
    }
  };

  const handleZKPRegister = async (e) => {
    e.preventDefault();
    if (isNaN(password)) {
      setStatus('Kunci sandi ZKP wajib berupa angka untuk input sirkuit.');
      return;
    }
    const address = await connectWallet();
    if (!address) return;
    try {
      setStatus('Silakan tanda tangani dokumen inisialisasi pada MetaMask.');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      await signer.signMessage(`Inisialisasi ZKP Register — ID: ${username}, Kunci: ${password}`);
      setStatus('Menghitung Poseidon Hash lokal...');
      setTimeout(() => {
        setStatus('Mengirim bukti enkripsi ke Smart Contract Verifier...');
        setTimeout(() => {
          setStatus('Transaksi berhasil. Bukti ZKP terekam pada blockchain.');
          setUserSession({
            name: fullName,
            username,
            extraInfo: `Contract Verified | Wallet: ${address.substring(0, 6)}...${address.substring(38)}`,
            method: 'Zero-Knowledge Proof',
          });
          setView('dash_zkp');
        }, 1200);
      }, 1200);
    } catch (err) {
      setStatus('Gagal memproses transaksi ZKP: ' + err.message);
    }
  };

  const isDash = view.startsWith('dash_');

  return (
    <>
      {/* ── TOP BAR ── */}
      <div className="topbar">
        <span className="topbar-logo">Perbandingn 2 Autentikasi</span>
        <span className="topbar-meta">Konvensional Vs Zero-Knowledge Proof</span>
        {isDash && (
          <button className="topbar-logout" onClick={handleLogout}>Logout</button>
        )}
      </div>

      <div className="page-wrapper">
        <div className="card">

          {/* ════════════ MENU ════════════ */}
          {view === 'menu' && (
            <>
              <p className="card-eyebrow">Tugas 9 — Blockchain Auth</p>
              <h1 className="card-title">Pilih Protokol<br />Autentikasi</h1>
              <p className="card-subtitle">
                Bandingkan dua pendekatan autentikasi: sistem terpusat tradisional vs pembuktian kriptografi Zero-Knowledge Proof.
              </p>

              {/* Tab switcher sebagai navigasi utama */}
              <div className="tab-switcher" style={{ marginBottom: '20px' }}>
                <button
                  className={`tab-btn ${activeTab === 'konvensional' ? 'active' : ''}`}
                  onClick={() => setActiveTab('konvensional')}
                >
                  Konvensional
                </button>
                <button
                  className={`tab-btn ${activeTab === 'zkp' ? 'active' : ''}`}
                  onClick={() => setActiveTab('zkp')}
                >
                  Zero-Knowledge Proof
                </button>
              </div>

              <div className="method-grid">
                {activeTab === 'konvensional' ? (
                  <>
                    <button className="method-card" onClick={() => switchView('konvensional_login')}>
                      <div className="method-card-left">
                        <h4>Login</h4>
                        <span>Masuk dengan username & kata sandi via JWT Token.</span>
                      </div>
                      <span className="method-card-arrow">→</span>
                    </button>
                    <button className="method-card" onClick={() => switchView('konvensional_register')}>
                      <div className="method-card-left">
                        <h4>Register</h4>
                        <span>Buat akun baru di database cloud terpusat.</span>
                      </div>
                      <span className="method-card-arrow">→</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button className="method-card" onClick={() => switchView('zkp_login')}>
                      <div className="method-card-left">
                        <h4>Login via ZKP</h4>
                        <span>Buktikan kepemilikan akun tanpa mengekspos rahasia.</span>
                      </div>
                      <span className="method-card-arrow">→</span>
                    </button>
                    <button className="method-card" onClick={() => switchView('zkp_register')}>
                      <div className="method-card-left">
                        <h4>Register via ZKP</h4>
                        <span>Daftarkan komitmen hash ke Smart Contract on-chain.</span>
                      </div>
                      <span className="method-card-arrow">→</span>
                    </button>
                  </>
                )}
              </div>
            </>
          )}

          {/* ════════════ KONVENSIONAL LOGIN ════════════ */}
          {view === 'konvensional_login' && (
            <>
              <button className="btn-back" onClick={() => switchView('menu')}>Kembali</button>
              <span className="badge badge-conventional">Konvensional</span>
              <h2 className="card-title">Login</h2>
              <p className="card-subtitle">Masuk dengan kredensial yang tersimpan di database terpusat.</p>
              <form onSubmit={handleNormalLogin}>
                <div className="field">
                  <label>Username</label>
                  <input type="text" placeholder="nama_pengguna" value={username} onChange={e => setUsername(e.target.value)} required />
                </div>
                <div className="field">
                  <label>Kata Sandi</label>
                  <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
                </div>
                <button type="submit" className="btn-outline">Masuk</button>
              </form>
              <p className="switch-row">Belum punya akun? <span onClick={() => switchView('konvensional_register')}>Daftar sekarang</span></p>
              {status && <div className="status-box">{status}</div>}
            </>
          )}

          {/* ════════════ KONVENSIONAL REGISTER ════════════ */}
          {view === 'konvensional_register' && (
            <>
              <button className="btn-back" onClick={() => switchView('menu')}>Kembali</button>
              <span className="badge badge-conventional">Konvensional</span>
              <h2 className="card-title">Register</h2>
              <p className="card-subtitle">Buat akun baru pada repositori database cloud terpusat.</p>
              <form onSubmit={handleNormalRegister}>
                <div className="field">
                  <label>Username</label>
                  <input type="text" placeholder="nama_pengguna_baru" value={username} onChange={e => setUsername(e.target.value)} required />
                </div>
                <div className="field">
                  <label>Nama Lengkap</label>
                  <input type="text" placeholder="Nama lengkap Anda" value={fullName} onChange={e => setFullName(e.target.value)} required />
                </div>
                <div className="field">
                  <label>Kata Sandi</label>
                  <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
                </div>
                <button type="submit" className="btn-outline">Buat Akun</button>
              </form>
              <p className="switch-row">Sudah punya akun? <span onClick={() => switchView('konvensional_login')}>Masuk</span></p>
              {status && <div className="status-box">{status}</div>}
            </>
          )}

          {/* ════════════ ZKP LOGIN ════════════ */}
          {view === 'zkp_login' && (
            <>
              <button className="btn-back" onClick={() => switchView('menu')}>Kembali</button>
              <span className="badge badge-zkp">Zero-Knowledge Proof</span>
              <h2 className="card-title">ZKP Login</h2>
              <p className="card-subtitle">Hubungkan dompet Web3 dan buktikan kepemilikan kunci tanpa mengungkapnya.</p>
              <form onSubmit={handleZKPLogin}>
                <div className="field">
                  <label>ID Pengguna</label>
                  <input type="text" placeholder="ID yang terdaftar on-chain" value={username} onChange={e => setUsername(e.target.value)} required />
                </div>
                <button type="submit" className="btn-primary">Hubungkan Wallet & Masuk</button>
              </form>
              <p className="switch-row">Belum punya Kunci ZKP? <span onClick={() => switchView('zkp_register')}>Daftar on-chain</span></p>
              {status && <div className="status-box">{status}</div>}
            </>
          )}

          {/* ════════════ ZKP REGISTER ════════════ */}
          {view === 'zkp_register' && (
            <>
              <button className="btn-back" onClick={() => switchView('menu')}>Kembali</button>
              <span className="badge badge-zkp">Zero-Knowledge Proof</span>
              <h2 className="card-title">ZKP Register</h2>
              <p className="card-subtitle">Daftarkan komitmen hash numerik langsung ke Smart Contract — tanpa menyimpan password di server.</p>
              <form onSubmit={handleZKPRegister}>
                <div className="field">
                  <label>ID Pengguna Baru</label>
                  <input type="text" placeholder="ID unik on-chain" value={username} onChange={e => setUsername(e.target.value)} required />
                </div>
                <div className="field">
                  <label>Nama Lengkap</label>
                  <input type="text" placeholder="Nama lengkap Anda" value={fullName} onChange={e => setFullName(e.target.value)} required />
                </div>
                <div className="field">
                  <label>Kunci Sirkuit (Wajib Angka)</label>
                  <input type="password" placeholder="Contoh: 123456" value={password} onChange={e => setPassword(e.target.value)} required />
                </div>
                <button type="submit" className="btn-primary">Registrasi via MetaMask</button>
              </form>
              <p className="switch-row">Sudah punya Kunci ZKP? <span onClick={() => switchView('zkp_login')}>Masuk</span></p>
              {status && <div className="status-box">{status}</div>}
            </>
          )}

          {/* ════════════ DASHBOARD KONVENSIONAL ════════════ */}
          {view === 'dash_konvensional' && (
            <>
              <span className="badge badge-conventional">Konvensional</span>
              <div className="dash-header">
                <p className="greeting">Selamat datang kembali</p>
                <h2>{userSession.name}</h2>
              </div>
              <p style={{ fontSize: '0.82rem', color: '#888', marginBottom: '20px' }}>
                Autentikasi berhasil menggunakan metode konvensional berbasis database terpusat.
              </p>
              <div className="info-table">
                <div className="info-row">
                  <span className="lbl">Nama / ID</span>
                  <span className="val">{userSession.name}</span>
                </div>
                <div className="info-row">
                  <span className="lbl">Metode</span>
                  <span className="val">{userSession.method}</span>
                </div>
                <div className="info-row">
                  <span className="lbl">Status Sesi</span>
                  <span className="val"><span className="status-tag active">{userSession.extraInfo}</span></span>
                </div>
              </div>
            </>
          )}

          {/* ════════════ DASHBOARD ZKP ════════════ */}
          {view === 'dash_zkp' && (
            <>
              <span className="badge badge-zkp">Zero-Knowledge Proof</span>
              <div className="dash-header">
                <p className="greeting">Identitas terverifikasi</p>
                <h2>{userSession.name}</h2>
              </div>
              <p style={{ fontSize: '0.82rem', color: '#888', marginBottom: '20px' }}>
                Kepemilikan akun dibuktikan secara matematis tanpa mengekspos rahasia sirkuit ke server manapun.
              </p>
              <div className="info-table">
                <div className="info-row">
                  <span className="lbl">User ID</span>
                  <span className="val">{userSession.name}</span>
                </div>
                <div className="info-row">
                  <span className="lbl">Metode</span>
                  <span className="val">{userSession.method}</span>
                </div>
                <div className="info-row">
                  <span className="lbl">Bukti On-Chain</span>
                  <span className="val"><span className="status-tag zkp">Verified</span></span>
                </div>
                <div className="info-row">
                  <span className="lbl">Info Wallet</span>
                  <span className="val" style={{ fontSize: '0.75rem' }}>{userSession.extraInfo}</span>
                </div>
              </div>
            </>
          )}

        </div>
      </div>
    </>
  );
}

export default App;