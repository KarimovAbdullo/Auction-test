import type { RouteObject } from 'react-router-dom'
import { useRoutes } from 'react-router-dom'
import { DashboardPage } from '../pages/DashboardPage.component'
import { AuctionListPage } from '../pages/AuctionListPage.component'
import { AuctionDetailPage } from '../pages/AuctionDetailPage.component'
import { AuctionBetsPage } from '../pages/AuctionBetsPage.component'
import { AuctionBidPage } from '../pages/AuctionBidPage.component'

export const routes: RouteObject[] = [
  { path: '/', element: <DashboardPage /> },
  { path: '/auctions', element: <AuctionListPage /> },
  { path: '/auctions/:auctionUuid', element: <AuctionDetailPage /> },
  { path: '/auctions/:auctionUuid/bets', element: <AuctionBetsPage /> },
  { path: '/auctions/:auctionUuid/bid', element: <AuctionBidPage /> },
]

export function AppRouter() {
  return useRoutes(routes)
}
