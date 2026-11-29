import { useOutletContext } from 'react-router-dom'
import type { Trainer } from '../../types'

// TrainerLayout loads the trainer's own record once and hands it to whichever tab is showing.
export const useTrainerContext = () => useOutletContext<{ trainer: Trainer }>()
