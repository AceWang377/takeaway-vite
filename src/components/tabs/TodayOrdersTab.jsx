import { useEffect, useId, useRef, useState } from 'react';
import './merchant-orders.css';

const money = (amount) => `£${Number(amount || 0).toFixed(2)}`;
const dateFormat = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

function OrderActions({ order, index, orderCount, onMove, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const container = useRef(null);
  const trigger = useRef(null);
  const disclosureId = useId();

  useEffect(() => {
    if (!open) return;
    function closeOnOutsidePress(event) {
      if (!container.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeOnOutsidePress);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function run(action) {
    close();
    action();
  }

  return (
    <div
      ref={container}
      className={`merchant-row-actions${index === orderCount - 1 && index > 0 ? ' merchant-row-actions-above' : ''}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault();
          close();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="merchant-action-trigger"
        aria-label={`${order.customerId}的订单操作`}
        aria-expanded={open}
        aria-controls={disclosureId}
        onClick={() => setOpen((current) => !current)}
      >
        <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <circle cx="4" cy="10" r="1.25" />
          <circle cx="10" cy="10" r="1.25" />
          <circle cx="16" cy="10" r="1.25" />
        </svg>
      </button>
      <div id={disclosureId} className="merchant-action-options" hidden={!open}>
        <button type="button" disabled={index === 0} onClick={() => run(() => onMove(order.id, 'up'))}>上移</button>
        <button type="button" disabled={index === orderCount - 1} onClick={() => run(() => onMove(order.id, 'down'))}>下移</button>
        <button type="button" onClick={() => run(() => onEdit(order))}>修改订单</button>
        <button type="button" className="merchant-danger" onClick={() => run(() => onDelete(order.id))}>删除订单</button>
      </div>
    </div>
  );
}

function PaymentBreakdown({ items }) {
  return (
    <details className="merchant-payment-breakdown">
      <summary>
        支付明细
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <dl className="merchant-payment-totals">
        {items.map(({ value, label, count, amount }) => (
          <div key={value}>
            <dt>{label}</dt>
            <dd>{count} 单 <span>{money(amount)}</span></dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

export default function TodayOrdersTab({
  ordersLoading,
  ordersTableError,
  todayOrdersDate,
  setTodayOrdersDate,
  todayDriverFilter,
  setTodayDriverFilter,
  drivers,
  currentDayOrders,
  todaySummary,
  driverMap,
  isAdmin,
  updateOrder,
  updatePaymentMethod,
  moveOrder,
  editOrder,
  deleteOrder,
  onRefresh,
  onNewOrder,
  refreshAvailable,
}) {
  const showRows = currentDayOrders.length > 0;
  const waitingForData = !showRows && (ordersLoading || ordersTableError);
  const selectedDay = new Date(`${todayOrdersDate}T00:00:00`);
  const paymentMethods = todaySummary.paymentBreakdown;
  const metrics = [
    ['订单数', todaySummary.totalOrders],
    ['总份数', todaySummary.totalQty],
    ['订单金额', money(todaySummary.totalAmount)],
    ['免餐单数', todaySummary.freeMealCount],
  ];

  return (
    <section className="merchant-page" aria-labelledby="merchant-today-title">
      <header className="merchant-page-heading">
        <div>
          <h1 id="merchant-today-title">今日订单</h1>
          {!Number.isNaN(selectedDay.getTime()) && (
            <time className="merchant-heading-date" dateTime={todayOrdersDate}>{dateFormat.format(selectedDay)}</time>
          )}
        </div>
        <div className="merchant-heading-actions">
          <button type="button" className="merchant-button" onClick={onRefresh} disabled={!refreshAvailable || ordersLoading}>
            刷新
          </button>
          <button type="button" className="merchant-button merchant-button-primary" onClick={onNewOrder}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            新建订单
          </button>
        </div>
      </header>

      <dl className="merchant-metrics merchant-panel">
        {metrics.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{waitingForData ? '—' : value}</dd>
          </div>
        ))}
      </dl>

      <div className="merchant-panel merchant-orders-panel">
        <div className="merchant-filters">
          <label>
            <span>查看日期</span>
            <input type="date" className="merchant-control" value={todayOrdersDate} onChange={(event) => setTodayOrdersDate(event.target.value)} />
          </label>
          <label>
            <span>骑手</span>
            <select className="merchant-control" value={todayDriverFilter} onChange={(event) => setTodayDriverFilter(event.target.value)}>
              <option value="all">全部骑手</option>
              {drivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.name}</option>)}
            </select>
          </label>
          <PaymentBreakdown items={paymentMethods} />
        </div>

        {ordersTableError && <div className="merchant-message merchant-message-error" role="alert">{ordersTableError}</div>}
        {ordersLoading && <div className={showRows ? 'merchant-message' : 'merchant-empty'} role="status">正在读取订单…</div>}
        {!showRows && !ordersLoading && !ordersTableError && (
          <div className="merchant-empty">
            <p>{todayDriverFilter === 'all' ? '所选日期暂无订单' : '该骑手在所选日期暂无订单'}</p>
            {todayDriverFilter !== 'all' && (
              <button type="button" className="merchant-button" onClick={() => setTodayDriverFilter('all')}>查看全部骑手</button>
            )}
          </div>
        )}
        {showRows && (
          <table className={`merchant-orders-table${isAdmin ? ' merchant-orders-editable' : ''}`} aria-label="订单列表" role="table">
            <colgroup>
              <col className="merchant-col-sequence" />
              <col />
              <col className="merchant-col-rider" />
              <col className="merchant-col-quantity" />
              <col className="merchant-col-payment" />
              {isAdmin && <col className="merchant-col-actions" />}
            </colgroup>
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">顺序</th>
                <th scope="col" role="columnheader">客户与配送信息</th>
                <th scope="col" role="columnheader">骑手</th>
                <th scope="col" role="columnheader">数量</th>
                <th scope="col" role="columnheader">支付方式</th>
                {isAdmin && <th scope="col" role="columnheader">操作</th>}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {currentDayOrders.map((order, index) => (
                <tr key={order.id} role="row">
                  <td className="merchant-order-sequence" role="cell"><span className="merchant-mobile-sequence">顺序 </span>{index + 1}</td>
                  <td className="merchant-order-customer" role="cell">
                    <div className="merchant-customer-name">
                      <strong>{order.customerId}</strong>
                      {order.isTemp && <span className="merchant-dinner">晚餐</span>}
                      {order.isFreeMeal && <span className="merchant-free-meal">免餐</span>}
                    </div>
                    {order.address && <div className="merchant-order-address">{order.address}</div>}
                    {order.phone && <a className="merchant-order-phone" href={`tel:${order.phone}`}>{order.phone}</a>}
                    {order.note && <div className="merchant-order-note">备注：{order.note}</div>}
                  </td>
                  <td className="merchant-order-rider" role="cell">
                    <span className="merchant-mobile-label">骑手</span>
                    {isAdmin ? (
                      <select
                        aria-label={`${order.customerId}的骑手`}
                        className="merchant-control"
                        value={order.driverId || ''}
                        onChange={(event) => updateOrder(order.id, { driverId: event.target.value })}
                      >
                        {!drivers.some((driver) => driver.id === order.driverId) && (
                          <option value={order.driverId || ''} disabled>{driverMap[order.driverId]?.name || '未分配'}</option>
                        )}
                        {drivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.name}</option>)}
                      </select>
                    ) : <span>{driverMap[order.driverId]?.name || '未分配'}</span>}
                  </td>
                  <td className="merchant-order-quantity" role="cell">{order.qty} 份</td>
                  <td className="merchant-order-payment" role="cell">
                    <span className="merchant-mobile-label">支付方式</span>
                    <select
                      aria-label={`${order.customerId}的支付方式`}
                      className="merchant-control"
                      data-payment={order.paymentMethod}
                      value={paymentMethods.some(({ value }) => value === order.paymentMethod) ? order.paymentMethod : 'other'}
                      onChange={(event) => updatePaymentMethod(order.id, event.target.value)}
                    >
                      {paymentMethods.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </td>
                  {isAdmin && (
                    <td className="merchant-order-actions" role="cell">
                      <OrderActions order={order} index={index} orderCount={currentDayOrders.length} onMove={moveOrder} onEdit={editOrder} onDelete={deleteOrder} />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
