import { Outlet } from 'react-router-dom';
import Topbar from './containers/Topbar';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import type { AppDispatch, RootState } from './utils/appStore';
import { loadInterestedAnimals } from './utils/animalsSlice';
import appStore from './utils/appStore';

function InterestedAnimalsSync() {
  const dispatch = useDispatch<AppDispatch>();
  const userId = useSelector((state: RootState) => state.user.user?._id);

  useEffect(() => {
    if (userId) void dispatch(loadInterestedAnimals(userId));
  }, [dispatch, userId]);

  return null;
}

function App() {
  return (
    <div>
      <Provider store={appStore}>
      <InterestedAnimalsSync />
      <Topbar />
      <Outlet />
      </Provider>
    </div>
  );
}

export default App;

/**
 * If we are using BrowerRouter in index.tsx, then we can directly use Routes and Route here. But since we are using createBrowserRouter and RouterProvider in index.tsx, we need to use Outlet here to render the child routes.
 *  <BrowserRouter>
      <InterestedAnimalsSync />
      <Topbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/animals" element={<AnimalsFeed />} />
        <Route path="/animals/:id" element={<AnimalDetails />} />
      </Routes>
    </BrowserRouter>
 */
