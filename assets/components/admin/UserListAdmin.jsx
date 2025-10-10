import React, { useContext, useEffect, useState } from "react";
import { PageTitleContext } from "../../context/PageTitleContext";
import "../../styles/admin/userListAdmin.css";
import UserRow from "./UserRow";
import { fetchAllUsers } from "../../api/ApiUser";
import Pagination from "../Pagination";

export default function UserListAdmin()
{
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const LIMIT_BY_PAGE = 10;

    const [users, setUsers] = useState(null);

    const reloadUsers = () => {
        fetchAllUsers(currentPage, LIMIT_BY_PAGE).then((data) => {
            setUsers(data.results);
            // console.log(data);
            setTotalPages(data.totalPages);
        }).catch((err) => console.error(err.message));
    }

    useEffect(() => {
       reloadUsers();
    }, [currentPage]);

    const { setPageTitle } = useContext(PageTitleContext);

    useEffect(() => {
        setPageTitle("Liste des utilisateurs")
    }, [setPageTitle]);



    return (
        <div className="user-list-container border-gradient">
            <div className="top-bar">
                <div className="user-filters">

                </div>
            </div>

            <div className="pagination-wrapper top-pagination">
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                />
            </div>

            <div className="user-list-header">
                <span className="user-column-title">ID</span>
                <span className="user-column-title">Pseudo</span>
                <span className="user-column-title">Mail</span>
                <span className="user-column-title">Personnage préféré</span>
                <span className="user-column-title"></span> {/* Pour le bouton faEye */}
            </div>

            <div className="user-list">

                <div className="user-list">
                    {users && users.map((user, index) => (
                        <UserRow key={user.id} user={user} isOdd={index % 2 === 1} onUserEdited={() => reloadUsers() }/>
                    ))}
                </div>
            </div>
        </div>
    )
}

