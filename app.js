// GANTI dengan alamat kontrak TabunganMahasiswa dari Remix
const ALAMAT = "ISI_ALAMAT_KONTRAK";

const ABI = [
  "function saldo(address) view returns (uint256)",
  "function setor() payable",
  "function tarik(uint256)"
];

const el = (id) => document.getElementById(id);
let rabby, kontrak, akun;

// Mencari Rabby Wallet (standar EIP-6963)
window.addEventListener("eip6963:announceProvider", ({ detail }) => {
  if (detail.info.rdns !== "io.rabby" || rabby) return;
  rabby = detail.provider;
  const ikon = document.createElement("img");
  ikon.src = detail.info.icon;
  ikon.alt = "";
  el("rabby").prepend(ikon);
  rabby.on("accountsChanged", () => location.reload());
});
window.dispatchEvent(new Event("eip6963:requestProvider"));

async function muatSaldo() {
  el("saldo").textContent = ethers.formatEther(await kontrak.saldo(akun));
}

el("rabby").onclick = async () => {
  try {
    if (!rabby) throw new Error("Rabby Wallet tidak ditemukan");
    const provider = new ethers.BrowserProvider(rabby);
    const signer = await provider.getSigner();
    if (!ethers.isAddress(ALAMAT)) throw new Error("Isi alamat kontrak di app.js");
    if ((await provider.getCode(ALAMAT)) === "0x") throw new Error("Kontrak tidak ada di jaringan ini");
    kontrak = new ethers.Contract(ALAMAT, ABI, signer);
    akun = signer.address;
    await muatSaldo();
    el("akun").textContent = "Terhubung: " + akun;
    el("pesan").textContent = "Wallet terhubung.";
    el("setor").disabled = el("tarik").disabled = false;
  } catch (e) {
    el("pesan").textContent = e.shortMessage || e.message;
  }
};

async function kirim(aksi) {
  try {
    const nilai = ethers.parseEther(el("jumlah").value.trim().replace(",", "."));
    el("pesan").textContent = "⏳ Memproses transaksi...";
    const tx = await aksi(nilai);
    await tx.wait();
    await muatSaldo();
    el("jumlah").value = "";
    el("pesan").textContent = "✅ Transaksi berhasil";
  } catch (e) {
    el("pesan").textContent = "❌ Gagal: " + (e.reason || e.shortMessage || e.message);
  }
}

el("setor").onclick = () => kirim((nilai) => kontrak.setor({ value: nilai }));
el("tarik").onclick = () => kirim((nilai) => kontrak.tarik(nilai));
