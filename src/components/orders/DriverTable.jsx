export default function DriverOrders({ orders, onTogglePaymentMethod, driverMap, showDriver, emptyMessage }) {
  if (!orders.length) return <p className="rider-empty">{emptyMessage}</p>;

  return (
    <ul className="rider-order-list">
      {orders.map((order) => {
        const riderName = showDriver && driverMap[order.driverId]?.name;
        const paymentMethod = order.paymentMethod || 'other';

        return (
          <li className="rider-order" key={order.id}>
            <div className="rider-order-heading">
              <h3>{order.customerId}</h3>
              {order.isFreeMeal && <span className="rider-free-meal">免餐</span>}
              <span className="rider-quantity" aria-label={`${order.qty} 份`}>×{order.qty}</span>
            </div>
            <div className="rider-order-details">
              <p>地址：{order.address || '—'}</p>
              {order.note && <p>备注：{order.note}</p>}
              {riderName && <p className="rider-order-assignee">骑手：{riderName}</p>}
            </div>
            <div className="rider-order-actions">
              {order.phone ? (
                <a
                  className="rider-call"
                  href={`tel:${order.phone}`}
                  aria-label={`拨打电话：${order.customerId}，${order.phone}`}
                >拨打电话</a>
              ) : <span className="rider-no-phone">无联系电话</span>}
              <label className="rider-payment">
                <span>支付方式</span>
                <select
                  aria-label={`支付方式：${order.customerId}`}
                  value={paymentMethod}
                  data-payment-method={paymentMethod}
                  onChange={(e) => onTogglePaymentMethod(order.id, e.target.value)}
                >
                  <option value="other">其他</option>
                  <option value="wechat">微信</option>
                  <option value="transfer">转账</option>
                  <option value="cash">现金</option>
                </select>
              </label>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
