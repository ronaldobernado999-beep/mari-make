import React, { useState, useEffect, useRef } from "react";

export default function App() {
  const clickCount = useRef(0);

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);

  const [isAdmin, setIsAdmin] = useState(false);
  const [senha, setSenha] = useState("");
  const [showLogin, setShowLogin] = useState(false);

  const [pix, setPix] = useState("");
  const [whatsapp, setWhatsapp] = useState("");

  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    image: "",
    description: ""
  });

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: ""
  });

  useEffect(() => {
    const savedProducts = JSON.parse(localStorage.getItem("products"));
    const savedOrders = JSON.parse(localStorage.getItem("orders"));
    const savedPix = localStorage.getItem("pix");
    const savedWhats = localStorage.getItem("whatsapp");

    if (savedProducts) setProducts(savedProducts);
    if (savedOrders) setOrders(savedOrders);
    if (savedPix) setPix(savedPix);
    if (savedWhats) setWhatsapp(savedWhats);
  }, []);

  useEffect(() => {
    localStorage.setItem("products", JSON.stringify(products));
    localStorage.setItem("orders", JSON.stringify(orders));
    localStorage.setItem("pix", pix);
    localStorage.setItem("whatsapp", whatsapp);
  }, [products, orders, pix, whatsapp]);

  const login = () => {
    if (senha === "4598") {
      setIsAdmin(true);
      setShowLogin(false);
    }
  };

  // 🔥 PRODUTO COM ID ÚNICO
  const addProduct = () => {
    if (!newProduct.name || !newProduct.price) return;

    const productWithId = {
      ...newProduct,
      id: Date.now()
    };

    setProducts((prev) => [...prev, productWithId]);

    setNewProduct({
      name: "",
      price: "",
      image: "",
      description: ""
    });
  };

  const removeProduct = (id) => {
    setProducts(products.filter((p) => p.id !== id));
  };

  const addToCart = (p) => {
    const index = cart.findIndex((i) => i.id === p.id);

    if (index >= 0) {
      const newCart = [...cart];
      newCart[index].qtd += 1;
      setCart(newCart);
    } else {
      setCart([...cart, { ...p, qtd: 1 }]);
    }
  };

  const changeQtd = (id, delta) => {
    const newCart = cart.map((item) =>
      item.id === id ? { ...item, qtd: item.qtd + delta } : item
    ).filter((item) => item.qtd > 0);

    setCart(newCart);
  };

  const total = cart.reduce(
    (s, i) =>
      s +
      (parseFloat((i.price + "").replace(",", ".")) || 0) * i.qtd,
    0
  );

  const finalizar = () => {
    const newOrder = {
      customer,
      items: cart,
      total,
      date: new Date().toLocaleString()
    };

    setOrders((prev) => [...prev, newOrder]);

    const msg = `Pedido Mari Make 💄
Nome: ${customer.name}
Telefone: ${customer.phone}
Endereço: ${customer.address}

Itens:
${cart.map(i => `- ${i.name} x${i.qtd}`).join("\n")}

Total: R$ ${total.toFixed(2)}`;

    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(msg)}`);

    setCart([]);
  };

  const uploadImage = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      setNewProduct({ ...newProduct, image: reader.result });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={styles.container}>

      <div style={styles.header}>
        <h1
          style={styles.logo}
          onClick={() => {
            clickCount.current++;
            if (clickCount.current >= 5) {
              setShowLogin(true);
              clickCount.current = 0;
            }
          }}
        >
          Mari Make
        </h1>
        <p style={styles.subtitle}>Beleza de Alto Padrão</p>
      </div>

      <div style={styles.grid}>
        {products.map((p) => (
          <div key={p.id} style={styles.card}>
            <img src={p.image} style={styles.img} />

            <h3>{p.name}</h3>
            <p style={styles.desc}>{p.description}</p>
            <p><b>R$ {p.price}</b></p>

            <button style={styles.btn} onClick={() => addToCart(p)}>
              + Adicionar
            </button>

            {isAdmin && (
              <button style={styles.removeBtn} onClick={() => removeProduct(p.id)}>
                ❌ Remover
              </button>
            )}
          </div>
        ))}
      </div>

      <div style={styles.box}>
        <h2>🛒 Carrinho</h2>

        {cart.map((item) => (
          <div key={item.id} style={styles.cartItem}>
            {item.name}
            <div>
              <button onClick={() => changeQtd(item.id, -1)}>-</button>
              {item.qtd}
              <button onClick={() => changeQtd(item.id, 1)}>+</button>
            </div>
          </div>
        ))}

        <h3>Total: R$ {total.toFixed(2)}</h3>
      </div>

      <div style={styles.box}>
        <input placeholder="Nome" onChange={(e) => setCustomer({ ...customer, name: e.target.value })}/>
        <input placeholder="Telefone" onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}/>
        <input placeholder="Endereço" onChange={(e) => setCustomer({ ...customer, address: e.target.value })}/>
      </div>

      <div style={styles.box}>
        <h2>💰 PIX</h2>
        <p>{pix || "Configure no admin"}</p>
      </div>

      <button style={styles.final} onClick={finalizar}>
        Finalizar Pedido
      </button>

      {showLogin && !isAdmin && (
        <div style={styles.admin}>
          <input placeholder="Senha" onChange={(e) => setSenha(e.target.value)} />
          <button onClick={login}>Entrar</button>
        </div>
      )}

      {isAdmin && (
        <div style={styles.admin}>
          <h3>Admin</h3>

          <input placeholder="Nome" onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}/>
          <input type="number" placeholder="Preço" onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}/>
          <input placeholder="Descrição" onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}/>
          <input type="file" onChange={uploadImage} />

          <button onClick={addProduct}>Publicar Produto</button>

          <input placeholder="Chave PIX" onChange={(e) => setPix(e.target.value)} />
          <input placeholder="WhatsApp" onChange={(e) => setWhatsapp(e.target.value)} />

          <h3>📦 Pedidos</h3>
          {orders.map((o, i) => (
            <div key={i}>
              <p><b>{o.customer.name}</b> - R$ {o.total}</p>
              <p>{o.date}</p>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

const styles = {
  container: { background: "#f8f5f2", minHeight: "100vh" },
  header: { textAlign: "center", padding: 20, background: "#3e2c23", color: "#fff" },
  logo: { fontSize: 32 },
  subtitle: { fontSize: 14, opacity: 0.8 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px,1fr))", gap: 15, padding: 15 },
  card: { background: "#fff", padding: 10, borderRadius: 15 },
  img: { width: "100%", height: 180, objectFit: "cover", borderRadius: 10 },
  desc: { fontSize: 13, opacity: 0.7 },
  btn: { background: "#3e2c23", color: "#fff", padding: 10, borderRadius: 10, width: "100%" },
  removeBtn: { background: "red", color: "#fff", marginTop: 5, width: "100%" },
  box: { background: "#fff", margin: 15, padding: 15, borderRadius: 15 },
  cartItem: { display: "flex", justifyContent: "space-between" },
  final: { width: "90%", margin: 15, padding: 15, background: "green", color: "#fff", borderRadius: 20 },
  admin: { background: "#fff", padding: 15, margin: 15 }
};