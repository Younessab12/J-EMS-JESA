// WrappedCalculationForm.tsx
import { useNavigate, useParams } from 'react-router-dom';
import CalculationForm from '@/app/calculation-form/page';
import { useEffect,useState } from 'react';
import { apiClient } from "@/api/api"
import { useQuery  } from "@tanstack/react-query"
import { LoadingScreen } from "@/components/loading-screen"


export interface Discipline {
    disciplines:{
        id: number;
        name: string;
        description: string;
    }[]
}

const getDisciplines = () => {
    return apiClient.get("disciplines/")
}

const WrappedCalculationForm = () => {
  const { discipline } = useParams();
  const [disciplineId, setDisciplineId] = useState<number | null>(null);
  const { data: DisciplineData, isLoading: isLoadingDisciplines,refetch:getDiscipline } = useQuery<Discipline>({
    queryKey: ["disciplines"],
    queryFn: async () => (await getDisciplines()).data,
    staleTime: Infinity,  // Keeps data fresh indefinitely to prevent re-fetching
  })


  useEffect(() => {
    const disciplineData = DisciplineData?.disciplines
    setDisciplineId(disciplineData?.find((item) => item.name.toLowerCase() == discipline)?.id ?? null)
    
  }, [DisciplineData,discipline])

  

  return <>
    {
        isLoadingDisciplines ? <LoadingScreen fullScreen text='getting Data' /> 
        : <div className="flex flex-col w-full h-full ">
            <h1 className="text-2xl font-bold text-center mb-4">
                {discipline?.toUpperCase()} Calculation Form
            </h1>
            <CalculationForm key={discipline} disciplineId={disciplineId ?? 0} />
        </div>
    }
  </>;
};

export default WrappedCalculationForm;
