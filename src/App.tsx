
function Checkout({products,user,orders,setOrders}:{products:Product[];user:User;orders:Order[];setOrders:(o:Order[])=>void}) {
  const {id}=useParams();
  const p=products.find(x=>x.id===id);
  const [step,setStep]=useState(1);
  const [name,setName]=useState(user.name);
  const [address,setAddress]=useState('');
  const [city,setCity]=useState('');
  const [method,setMethod]=useState('Bank transfer (simulated)');
  const [bank,setBank]=useState('Bank of Ceylon');
  const [done,setDone]=useState<Order|null>(null);

  if(!p) return <div className="section">Product unavailable. <Link to="/shop">Return to shop</Link></div>;

  const selectedProduct=p;

  function pay(e:FormEvent) {
    e.preventDefault();
    const order:Order={
      id:`VCLK-${Date.now().toString().slice(-8)}`,
      date:new Date().toLocaleDateString(),
      total:selectedProduct.price+DELIVERY_FEE,
      subtotal:selectedProduct.price,
      deliveryFee:DELIVERY_FEE,
      customerEmail:user.email,
      status:method.startsWith('Bank')?`Bank transfer selected (${bank}) · awaiting staff verification`:method.startsWith('Online')?'Simulated online payment · no money charged':'Cash on delivery · pending',
      items:[selectedProduct.name]
    };
    setOrders([...orders,order]);
    setDone(order);
    setStep(3);
  }

  return <section className="section checkout-wrap">
    <span className="eyebrow">A LITTLE SOMETHING FOR YOU</span>
    <h1>Checkout</h1>
    <div className="steps">
      <span className={step>=1?'active':''}>1. Delivery</span>
      <span className={step>=2?'active':''}>2. Payment</span>
      <span className={step>=3?'active':''}>3. Confirmation</span>
    </div>
    {done?<div className="confirmation">
      <div className="success-icon"><CheckCircle2 size={35}/></div>
      <h2>Thank you for your order!</h2>
      <p>Your order has been created successfully. This is a simulated payment; no money was transferred.</p>
      <div className="order-number">
        <span>Order number</span>
        <b>{done.id}</b>
        <button onClick={()=>navigator.clipboard?.writeText(done.id)}>Copy</button>
      </div>
      <p className="muted">Payment status: {done.status}</p>
      <Link className="btn primary" to="/account">View my orders</Link>
    </div>:<div className="checkout-grid">
      <form className="checkout-form" onSubmit={e=>{e.preventDefault();if(step===1)setStep(2);else pay(e)}}>
        {step===1?<>
          <h2>Delivery details</h2>
          <label>Full name<input value={name} onChange={e=>setName(e.target.value)} required/></label>
          <label>Delivery address<textarea value={address} onChange={e=>setAddress(e.target.value)} required rows={3} placeholder="House number, street, village"/></label>
          <label>City / town<input value={city} onChange={e=>setCity(e.target.value)} required/></label>
          <button className="btn primary" type="submit">Continue to payment <ArrowRight size={16}/></button>
        </>:<>
          <h2>Choose a payment method</h2>
          <p className="muted">Demo payment only. Never enter real banking passwords, PINs, or card details here.</p>
          {['Bank transfer (simulated)','Cash on delivery (demo)','Online payment (simulated)'].map(m=><label className="payment-choice" key={m}>
            <input type="radio" name="payment" checked={method===m} onChange={()=>setMethod(m)}/>
            <span><b>{m}</b><small>{m.startsWith('Bank')?'Choose a demo bank below and use the displayed reference details.':m.startsWith('Cash')?'Pay when your order is delivered. Status will remain pending.':'Simulated checkout only; no card details or real charge.'}</small></span>
          </label>)}
          {method.startsWith('Bank')&&<div className="bank-details">
            <h3>Bank transfer details (DEMO ONLY)</h3>
            <label>Select bank<select value={bank} onChange={e=>setBank(e.target.value)}>
              <option>Bank of Ceylon</option><option>People's Bank</option><option>Commercial Bank</option><option>Hatton National Bank</option>
            </select></label>
            <p><b>Account name:</b> VillageCraft LK (Demo)</p>
            <p><b>Account number:</b> 000123456789</p>
            <p><b>Branch:</b> Colombo Main Branch</p>
            <p><b>Items:</b> {money(selectedProduct.price)}</p>
            <p><b>Island-wide delivery:</b> {money(DELIVERY_FEE)}</p>
            <p><b>Total payable:</b> {money(selectedProduct.price+DELIVERY_FEE)}</p>
            <p><b>Payment reference:</b> VC-{id}-{user.email.split('@')[0].replace(/[^a-z0-9]/gi,'').slice(0,8).toUpperCase()}</p>
            <small>These are placeholder details for testing only. Do not transfer real money.</small>
          </div>}
          {method.startsWith('Online')&&<div className="bank-details">
            <h3>Demo online payment</h3>
            <p>This demo will create an order record only. No real payment provider is connected and no money will be charged.</p>
          </div>}
          <div className="button-row">
            <button type="button" className="btn secondary" onClick={()=>setStep(1)}>Back</button>
            <button className="btn primary" type="submit">Confirm demo order <CheckCircle2 size={16}/></button>
          </div>
        </>}
      </form>
      <aside className="order-summary">
        <h3>Order summary</h3>
        <div className="summary-product">
          <img src={selectedProduct.image} alt=""/>
          <div><b>{selectedProduct.name}</b><small>{selectedProduct.category}</small><strong>{money(selectedProduct.price)}</strong></div>
        </div>
        <div className="summary-line"><span>Subtotal</span><b>{money(selectedProduct.price)}</b></div>
        <div className="summary-line"><span>Island-wide delivery</span><b>{money(DELIVERY_FEE)}</b></div>
        <div className="summary-total"><span>Total</span><b>{money(selectedProduct.price+DELIVERY_FEE)}</b></div>
      </aside>
    </div>}
  </section>;
}
