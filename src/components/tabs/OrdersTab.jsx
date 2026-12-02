import './merchant-orders.css';

function OrderField({ label, required = false, children }) {
  return (
    <label className="merchant-form-field">
      <span>{label}{required && <span className="merchant-required" aria-hidden="true"> *</span>}</span>
      {children}
    </label>
  );
}

export default function OrdersTab({
  saveOrder,
  orderForm,
  setOrderForm,
  matchingCustomers,
  fillFromCustomer,
  selectedCustomerStats,
  settings,
  drivers,
  editingOrderId,
  fmtMoney,
  errorMessage,
  isAdmin,
  orderSaving,
  onBack,
  onAdminLogin,
}) {
  function updateField(name, value) {
    setOrderForm((current) => ({ ...current, [name]: value }));
  }

  function submitOrder(event) {
    event.preventDefault();
    if (isAdmin && !orderSaving) saveOrder(event);
  }

  const customerHistory = [
    ['历史订餐数量', selectedCustomerStats.totalQty],
    ['现金付费订单数', selectedCustomerStats.cashOrders],
    ['可用免餐', selectedCustomerStats.availableFreeMeals],
    ['已用免餐', selectedCustomerStats.usedFreeMeals],
    ['手动现金历史', selectedCustomerStats.manualCashHistory],
  ];

  return (
    <section className="merchant-page" aria-labelledby="merchant-entry-title">
      <header className="merchant-page-heading merchant-entry-heading">
        <div>
          <h1 id="merchant-entry-title">{editingOrderId ? '修改订单' : '新建订单'}</h1>
          <button type="button" className="merchant-back" onClick={onBack}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 6-6 6 6 6" />
            </svg>
            返回今日订单
          </button>
        </div>
      </header>

      {errorMessage && <div className="merchant-message merchant-message-error" role="alert">{errorMessage}</div>}
      {!isAdmin && (
        <div className="merchant-message merchant-login-message">
          <span>管理员登录后可录单。</span>
          {onAdminLogin && <button type="button" className="merchant-button" onClick={onAdminLogin}>管理员登录</button>}
        </div>
      )}

      <div className="merchant-entry-layout">
        <form className="merchant-entry-form" onSubmit={submitOrder} aria-busy={orderSaving}>
          <fieldset className="merchant-panel merchant-form-panel" disabled={!isAdmin || orderSaving}>
            <div className="merchant-form-group" role="group" aria-labelledby="merchant-entry-customer-title">
              <h2 id="merchant-entry-customer-title">客户信息</h2>
              <div className="merchant-customer-fields">
                <div>
                  <OrderField label="客户名称" required>
                    <input
                      className="merchant-control"
                      value={orderForm.customerId}
                      onChange={(event) => updateField('customerId', event.target.value)}
                      placeholder="姓名或微信名"
                      required
                    />
                  </OrderField>
                  {matchingCustomers.length > 0 && (
                    <ul className="merchant-customer-matches" aria-label="匹配到的客户">
                      {matchingCustomers.slice(0, 5).map((customer) => (
                        <li key={customer.id}>
                          <button type="button" onClick={() => fillFromCustomer(customer)}>
                            <span>匹配到客户：{customer.customerId}</span>
                            {(customer.phone || customer.address) && <small>{[customer.phone, customer.address].filter(Boolean).join(' · ')}</small>}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <OrderField label="联系电话" required>
                  <input
                    className="merchant-control"
                    type="tel"
                    value={orderForm.phone}
                    onChange={(event) => updateField('phone', event.target.value)}
                    placeholder="07…"
                    required
                  />
                </OrderField>
                <div className="merchant-address-field">
                  <OrderField label="配送地址" required>
                    <input
                      className="merchant-control"
                      value={orderForm.address}
                      onChange={(event) => updateField('address', event.target.value)}
                      placeholder="公寓地址或门牌号"
                      required
                    />
                  </OrderField>
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset className="merchant-panel merchant-form-panel" disabled={!isAdmin || orderSaving}>
            <div className="merchant-form-group" role="group" aria-labelledby="merchant-entry-order-title">
              <h2 id="merchant-entry-order-title">订单信息</h2>
              <div className="merchant-order-fields">
                <OrderField label="日期" required>
                  <input className="merchant-control" type="date" value={orderForm.date} onChange={(event) => updateField('date', event.target.value)} required />
                </OrderField>
                <OrderField label="订餐数量" required>
                  <input className="merchant-control" type="number" min="1" value={orderForm.qty} onChange={(event) => updateField('qty', event.target.value)} required />
                </OrderField>
                <OrderField label="分配骑手">
                  <select className="merchant-control" value={orderForm.driverId} onChange={(event) => updateField('driverId', event.target.value)}>
                    {drivers.length === 0 && <option value="">暂无骑手</option>}
                    {drivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.name}</option>)}
                  </select>
                </OrderField>
                <label className="merchant-dinner-control">
                  <input type="checkbox" checked={orderForm.isTemp} onChange={(event) => updateField('isTemp', event.target.checked)} />
                  <span className="merchant-dinner">晚餐</span>
                </label>
              </div>
              <OrderField label="备注">
                <textarea className="merchant-control merchant-note-field" value={orderForm.note} onChange={(event) => updateField('note', event.target.value)} placeholder="口味、房号或配送说明" />
              </OrderField>
              <div className="merchant-form-footer">
                <div className="merchant-order-total">
                  <span>订单金额</span>
                  <output>{fmtMoney(Number(settings.mealPrice) * Number(orderForm.qty || 1))}</output>
                </div>
                <button type="submit" className="merchant-button merchant-button-primary">
                  {orderSaving ? '正在保存…' : editingOrderId ? '更新订单' : '保存订单'}
                </button>
              </div>
            </div>
          </fieldset>
        </form>

        <aside className="merchant-panel merchant-customer-history" aria-labelledby="merchant-customer-history-title">
          <h2 id="merchant-customer-history-title">客户历史</h2>
          {orderForm.customerId ? (
            <dl>
              {customerHistory.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
          ) : <p>输入客户名称后查看订餐记录和免餐资格。</p>}
        </aside>
      </div>
    </section>
  );
}
