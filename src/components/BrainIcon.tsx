import Image from 'next/image'

const BrainIcon: React.FC = () => {
  return (
    <div className='h-auto max-w-lg'>
      <Image
        src="/brainCartoon.png"
        alt="Picture of the brain"
        width={800}
        height={800}
      />
    </div>
  )
}

export default BrainIcon
