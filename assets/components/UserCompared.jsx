import React from "react";


export default function UserCompared({ username = ""})
{
    return (
        <div className="user-compared border-gradient">
            {username}
        </div>
    );
}