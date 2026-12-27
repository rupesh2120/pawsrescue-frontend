import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from "../../components/Button"
import { Cards } from "../Cards"
import { fetchAnimals } from "../../utils/animalsSlice"
import type { AppDispatch, RootState } from "../../utils/appStore"

export interface Pet {
  id: number | string,
  name: string,
  type: string,
  age?: number,
  breed?: string,
  isVaccinated?: boolean,
  liked: boolean,
  contactRequestId?: string,
  contactRequestStatus?: string,
  location: string,
  rescuedDate?: string,
  about?: string,
  gender?: string,
  healthStatus?: string,
  address?: string,
  availableSince?: string,
  adoptionFee?: number,
  contact?: { orgName?: string },
  attributes: string[],
  imageUrl: string,
}

export const FeaturedPetsSection = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const userId = useSelector((state: RootState) => state.user.user?._id);
  const { animals: petsData, error: feedError } = useSelector((state: RootState) => state.animals);

  useEffect(() => {
    void dispatch(fetchAnimals({ limit: 6 }));
  }, [dispatch, userId]);

  return (
    <div className="px-4 py-8 sm:px-6 lg:py-16">
      <div className="max-w-6xl mx-auto">
       <Cards petsData={petsData} />
      {feedError && <p className="mt-4 text-center text-sm text-red-600">{feedError}</p>}
      </div>
      <div className="flex justify-center mt-8">
        <Button 
          text="View All Animals"
          bgColor="rgb(var(--color-primary))"
          textColor="white"
          padding="12px 32px"
          radius="16px"
          fontSize="16px"
          fontWeight="400"
          onClick={() => navigate('/animals')}
          showHoverIcon={true}
        />
      </div>
    </div>
  )
}