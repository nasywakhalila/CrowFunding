// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TabunganMahasiswa {
    mapping(address => uint256) public saldo;

    event Setor(address indexed pemilik, uint256 jumlah);
    event Tarik(address indexed pemilik, uint256 jumlah);

    function setor() external payable {
        require(msg.value > 0, "Jumlah harus lebih dari 0");
        saldo[msg.sender] += msg.value;
        emit Setor(msg.sender, msg.value);
    }

    function tarik(uint256 _jumlah) external {
        require(_jumlah > 0, "Jumlah harus lebih dari 0");
        require(saldo[msg.sender] >= _jumlah, "Saldo tidak cukup");
        saldo[msg.sender] -= _jumlah; // kurangi dulu (anti reentrancy)
        emit Tarik(msg.sender, _jumlah);
        (bool ok, ) = payable(msg.sender).call{value: _jumlah}("");
        require(ok, "Transfer gagal");
    }
}
