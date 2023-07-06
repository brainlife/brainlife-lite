import React, { useEffect, useState } from 'react';
import Select  from 'react-select';
import axios from 'axios';

const SelectDropDown: React.FC = () => {
    
    const [options, setOptions] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    useEffect(() => {
        axios.get('https://brainlife.io/api/warehouse/datatype?sort=name&select=name')
        .then((response) => {
            const options = response.data.datatypes.map((datatype: any) => ({
                value: datatype.name,
                label: datatype.name
            }));
            setOptions(options);
            setIsLoading(false);
        }).catch((error)=> {
            console.log(error);
            setIsLoading(false)
        });
    }, []);

    return (
        <Select 
        isMulti
        name="inputDatatype"
        options={isLoading ? [{ value: "", label: "Loading..."}] : options}
        className="basic-multi-select"
        classNamePrefix="select"
        />
    )
}

export default SelectDropDown;
